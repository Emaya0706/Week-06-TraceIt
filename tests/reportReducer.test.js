import test from "node:test";
import assert from "node:assert/strict";
import { reportReducer } from "../src/context/reportReducer.js";

const initial = [{ id: "wallet", type: "Found", ownerId: "priya", status: "Open", claims: [] }];
const claim = (userId) => ({
  type: "ADD_CLAIM",
  userId,
  payload: { reportId: "wallet", message: "A bus ticket is inside." },
});
const decide = (claimantId, decision, userId = "priya") => ({
  type: "DECIDE_CLAIM",
  userId,
  payload: { reportId: "wallet", claimantId, decision },
});
const one = reportReducer(initial, claim("arjun"));
const two = reportReducer(one, claim("sam"));

test("create a report with current user and an open status", () => {
  const [item] = reportReducer(initial, {
    type: "ADD_REPORT",
    userId: "arjun",
    payload: { id: "new", title: "Keys" },
  });
  assert.equal(item.ownerId, "arjun");
  assert.equal(item.status, "Open");
  assert.deepEqual(item.claims, []);
});
test("guest cannot add reports", () => {
  assert.deepEqual(reportReducer(initial, { type: "ADD_REPORT", payload: {} }), initial);
});
test("valid claim changes status without mutating the earlier array", () => {
  assert.equal(one[0].status, "In review");
  assert.equal(one[0].claims[0].status, "Pending");
  assert.equal(initial[0].claims.length, 0);
});
test("own reports, guests and lost items cannot be claimed", () => {
  assert.deepEqual(reportReducer(initial, claim("priya")), initial);
  assert.deepEqual(reportReducer(initial, claim(null)), initial);
  const lost = [{ ...initial[0], type: "Lost" }];
  assert.deepEqual(reportReducer(lost, claim("arjun")), lost);
});
test("duplicate claim is blocked", () => assert.deepEqual(reportReducer(one, claim("arjun")), one));
test("non-reporter cannot decide a claim", () =>
  assert.deepEqual(reportReducer(one, decide("arjun", "Accepted", "sam")), one));
test("rejection leaves other pending claims open and reopens after the final rejection", () => {
  const rejected = reportReducer(two, decide("arjun", "Rejected"));
  assert.equal(rejected[0].status, "In review");
  assert.equal(reportReducer(rejected, decide("sam", "Rejected"))[0].status, "Open");
});
test("acceptance closes item, rejects competing claims, blocks new claims", () => {
  const accepted = reportReducer(two, decide("arjun", "Accepted"));
  assert.equal(accepted[0].status, "Claimed");
  assert.deepEqual(
    accepted[0].claims.map((c) => c.status),
    ["Accepted", "Rejected"],
  );
  assert.deepEqual(reportReducer(accepted, claim("other")), accepted);
  assert.deepEqual(reportReducer(accepted, decide("sam", "Accepted")), accepted);
});
test("API retries do not duplicate reports or erase claims", () => {
  const action = { type: "ADD_SAMPLES", payload: [...initial, { id: "api-1" }] };
  const merged = reportReducer(one, action);
  assert.deepEqual(reportReducer(merged, action), merged);
  assert.equal(merged[0].claims.length, 1);
});
test("only the owner can resolve a lost item", () => {
  const lost = [{ ...initial[0], type: "Lost" }];
  const action = { type: "MARK_RETURNED", payload: { reportId: "wallet" }, userId: "arjun" };
  assert.deepEqual(reportReducer(lost, action), lost);
  assert.equal(reportReducer(lost, { ...action, userId: "priya" })[0].status, "Claimed");
});
