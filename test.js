import { test } from "node:test";
import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { once } from "node:events";
import { mkdtempSync, rmSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
test("project access, persistence, feedback and revocation", async () => {
  const dir = mkdtempSync(path.join(tmpdir(), "matrix-")),
    url = "http://localhost:3197/api/";
  let proc;
  async function start() {
    proc = spawn(process.execPath, ["server.js"], {
      env: {
        ...process.env,
        MODE: "local",
        LOCAL_DIR: dir,
        PORT: "3197",
        NODE_ENV: "test",
        HOST: "127.0.0.1",
        PUBLIC_ORIGIN: "http://localhost:3197",
      },
      stdio: ["ignore", "pipe", "inherit"],
    });
    await once(proc.stdout, "data");
  }
  async function stop() {
    proc.kill();
    await once(proc, "exit");
  }
  const call = async (cookie, route, body, status = 200) => {
    const r = await fetch(url + route, {
      method: body ? "POST" : "GET",
      headers: { cookie, "Content-Type": "application/json", "X-Matrix": "1" },
      body: JSON.stringify(body),
    });
    assert.equal(r.status, status, route);
    if (route === "auth") return r.headers.get("set-cookie").split(";")[0];
    if (route.endsWith(".jpg")) return (await r.arrayBuffer()).byteLength;
    return r.json();
  };
  try {
    await start();
    const login = (name, role, register = true) =>
      call("", "auth", {
        name,
        email: name + "@example.org",
        role,
        password: "Testing-only!38",
        register,
      });
    let a = await login("a", "professional"),
      c = await login("c", "customer"),
      b = await login("b", "customer");
    const code = (await call(c, "me")).user.uid;
    const img =
      "data:image/jpeg;base64," + readFileSync("public/0.jpg", "base64");
    const id = (
      await call(a, "project", {
        action: "save",
        data: {
          name: "Test",
          currency: "USD",
          views: [{ img, notes: [], rev: 1, comments: [] }],
        },
      })
    ).id;
    const route = "project/" + id;
    await call(c, route, undefined, 403);
    await call(a, route, {
      action: "invite",
      version: 1,
      customer: "c@example.org",
      code,
    });
    const file = (await call(c, route)).data.views[0].img.slice(5);
    assert.ok((await call(c, file)) > 100);
    await call(b, file, undefined, 403);
    await call(c, route, { action: "save", version: 2 }, 403);
    await call(c, route, {
      action: "review",
      decision: "change",
      index: 0,
      message: "Change flooring",
      version: 2,
    });
    await call(
      a,
      route,
      {
        action: "review",
        decision: "comment",
        index: 0,
        message: "stale",
        version: 2,
      },
      409,
    );
    await call(c, "logout", {});
    await call(c, route, undefined, 401);
    await stop();
    await start();
    c = await login("c", "customer", false);
    assert.equal(
      (await call(c, route)).data.views[0].comments[0].text,
      "Change flooring",
    );
    await call(c, route, {
      action: "review",
      decision: "approve",
      index: 0,
      version: 3,
    });
    assert.equal((await call(a, route)).data.views[0].status, "Approved");
    const supplier = await login("wood", "supplier");
    const uid = (await call(supplier, "me")).user.uid;
    await call(a, route, {
      action: "invite",
      customer: "wood@example.org",
      code: uid,
      version: 4,
    });
    const offer = {
      action: "quote",
      title: "Oak",
      unit: "board",
      quantity: 5,
      rate: 20,
      terms: "With delivery",
      until: "2099-12-31",
      version: 5,
    };
    await call(c, route, offer, 403);
    await call(supplier, route, offer);
    const quote = (await call(a, route)).data.quotes[0];
    assert.equal(quote.quantity * quote.rate, 100);
    const decision = { action: "decision", id: quote.id };
    await call(
      supplier,
      route,
      { ...decision, next: "Selected", version: 6 },
      403,
    );
    await call(c, route, { ...decision, next: "Preferred", version: 6 });
    await call(a, route, { ...decision, next: "Selected", version: 7 });
    await call(a, route, { ...decision, next: "Completed", version: 8 });
    const entry = {
      action: "field",
      author: uid,
      nonce: "b".repeat(48),
      body: "Site cleared",
    };
    await call(supplier, route, { ...entry, version: 9 });
    await call(supplier, route, { ...entry, version: 10 });
    const after = (await call(c, route)).data;
    assert.equal(after.log.length, 1);
    assert.equal(after.quotes[0].status, "Completed");
    await call(a, route, { action: "revoke", customer: code, version: 11 });
    await call(a, route, {
      action: "task",
      version: 12,
      task: {
        assignee: uid,
        title: "Supply schedule",
        priority: "High",
        due: "2030-12-01",
      },
    });
    const work = (await call(supplier, route)).data.actions[0];
    await call(
      supplier,
      route,
      { action: "task", task: work, version: 13 },
      403,
    );
    await call(supplier, route, {
      action: "task",
      task: work,
      op: "toggle",
      version: 13,
    });
    assert.equal((await call(a, route)).data.actions[0].done, true);
    await call(c, route, undefined, 403);
  } finally {
    if (proc?.exitCode === null && !proc.killed) await stop();
    rmSync(dir, { recursive: true, force: true });
  }
});
