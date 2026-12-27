// A pure reducer: each action returns a new array without mutating the old state.
export function reportReducer(state, action) {
  const { payload, userId } = action;

  switch (action.type) {
    case "ADD_REPORT":
      if (!userId) return state;
      return [{ ...payload, ownerId: userId, status: "Open", claims: [] }, ...state];

    case "ADD_SAMPLES":
      return [
        ...state,
        ...payload.filter((item) => !state.some((report) => report.id === item.id)),
      ];

    case "ADD_CLAIM":
      return state.map((report) => {
        if (report.id !== payload.reportId || !userId || report.type !== "Found") return report;
        if (report.ownerId === userId || report.status === "Claimed") return report;
        if (report.claims.some((claim) => claim.userId === userId)) return report;
        if (payload.message.trim().length < 10) return report;

        const claim = { userId, message: payload.message.trim(), status: "Pending" };
        return { ...report, claims: [...report.claims, claim], status: "In review" };
      });

    case "DECIDE_CLAIM":
      return state.map((report) => {
        if (
          report.id !== payload.reportId ||
          report.ownerId !== userId ||
          report.status === "Claimed"
        )
          return report;
        if (!["Accepted", "Rejected"].includes(payload.decision)) return report;
        const target = report.claims.find((claim) => claim.userId === payload.claimantId);
        if (!target || target.status !== "Pending") return report;

        const accepted = payload.decision === "Accepted";
        const claims = report.claims.map((claim) => {
          if (claim.userId === payload.claimantId) return { ...claim, status: payload.decision };
          if (accepted && claim.status === "Pending") return { ...claim, status: "Rejected" };
          return claim;
        });
        const hasPending = claims.some((claim) => claim.status === "Pending");
        return {
          ...report,
          claims,
          status: accepted ? "Claimed" : hasPending ? "In review" : "Open",
        };
      });

    case "MARK_RETURNED":
      return state.map((report) =>
        report.id === payload.reportId &&
        report.ownerId === userId &&
        report.type === "Lost" &&
        report.status === "Open"
          ? { ...report, status: "Claimed" }
          : report,
      );

    default:
      return state;
  }
}
