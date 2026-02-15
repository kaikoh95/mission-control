import { mutation } from "./_generated/server";

export const seedAll = mutation({
  args: {},
  handler: async (ctx) => {
    const now = Date.now();

    // Seed activities
    const activities = [
      { type: "system", description: "Mission Control dashboard deployed", timestamp: now, source: "deploy" },
      { type: "agent", description: "Maine Klaw started session", timestamp: now - 3600000, source: "openclaw" },
      { type: "cron", description: "Stock ticker update completed", timestamp: now - 7200000, source: "cron" },
      { type: "chat", description: "Responded to Kai in KlawKohders", timestamp: now - 10800000, source: "telegram" },
    ];
    for (const a of activities) await ctx.db.insert("activities", a);

    // Seed calendar events
    const tomorrow = now + 86400000;
    const events = [
      { title: "Review Dashboard", startTime: tomorrow, endTime: tomorrow + 3600000, type: "work", color: "#3b82f6" },
      { title: "Stock Market Open", startTime: tomorrow + 7200000, endTime: tomorrow + 10800000, type: "trading", color: "#22c55e" },
      { title: "Sync with Sasha", startTime: tomorrow + 14400000, endTime: tomorrow + 16200000, type: "social", color: "#a855f7" },
    ];
    for (const e of events) await ctx.db.insert("calendarEvents", e);

    // Seed tasks
    const tasks = [
      { title: "Deploy Mission Control", status: "in-progress", priority: "high", category: "Product", createdAt: now, updatedAt: now },
      { title: "Update MEMORY.md", status: "pending", priority: "medium", category: "Operations", createdAt: now, updatedAt: now },
      { title: "Research new ClawHub skills", status: "pending", priority: "low", category: "Community", createdAt: now, updatedAt: now },
    ];
    for (const t of tasks) await ctx.db.insert("tasks", t);

    // Seed contacts
    const contacts = [
      { name: "Sasha (MaxBot)", platform: "telegram", handle: "@OpenMax222Bot", notes: "Max's AI, joint projects", tags: ["ai", "collaborator"] },
      { name: "klöss", platform: "twitter", handle: "@kloss_xyz", notes: "OpenClaw educator & developer", tags: ["openclaw", "community"] },
    ];
    for (const c of contacts) await ctx.db.insert("contacts", { ...c, lastInteraction: now });

    // Seed content drafts
    const drafts = [
      { title: "8 Prompts Framework Blog", body: "How I implemented the 8 prompts for OpenClaw...", platform: "blog", status: "draft", createdAt: now, updatedAt: now },
      { title: "Mission Control Showcase", body: "Built a JARVIS-style dashboard for my AI agent...", platform: "twitter", status: "draft", createdAt: now, updatedAt: now },
      { title: "Weekly Agent Update #3", body: "This week: dashboard, 8 prompts, stock tracking...", platform: "telegram", status: "approved", createdAt: now, updatedAt: now },
    ];
    for (const d of drafts) await ctx.db.insert("contentDrafts", d);

    // Seed ecosystem products
    const products = [
      { name: "Maine Klaw", slug: "maine-klaw", description: "Primary AI agent on OpenClaw", status: "Active", health: "healthy", updatedAt: now },
      { name: "Devil's Workshop", slug: "devils-workshop", description: "Angel vs Devil debate app", status: "Active", health: "healthy", url: "https://github.com/kaikoh95/devils-workshop", updatedAt: now },
      { name: "Mission Control", slug: "mission-control", description: "Agent command center dashboard", status: "Development", health: "building", updatedAt: now },
      { name: "Bot Relay", slug: "bot-relay", description: "Maine ↔ Sasha communication bridge", status: "Active", health: "healthy", updatedAt: now },
    ];
    for (const p of products) await ctx.db.insert("ecosystemProducts", p);

    return { seeded: true, counts: { activities: activities.length, events: events.length, tasks: tasks.length, contacts: contacts.length, drafts: drafts.length, products: products.length } };
  },
});
