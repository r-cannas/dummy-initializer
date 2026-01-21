export default {
  type: "object",
  required: ["configs", "tenants"],
  properties: {
    tenants: {
      type: "array",
      items: { type: "string" }
    },
    configs: {
      type: "object",
      required: ["genericMyAgendaUserCode", "customMyAgendaUserCode"],
      properties: {
        genericMyAgendaUserCode: { type: "string" },
        customMyAgendaUserCode: { type: "string" },
        customMyAgendaUserEmail: { type: "string" }
      }
    }
  }
};