import { query, mutation } from "./_generated/server";
import { v } from "convex/values";

export const list = query({
  args: {
    startAfter: v.optional(v.number()),
    startBefore: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    let q = ctx.db.query("calendarEvents").withIndex("by_start");
    if (args.startAfter !== undefined) {
      q = q.filter((q_) => q_.gte(q_.field("startTime"), args.startAfter!));
    }
    if (args.startBefore !== undefined) {
      q = q.filter((q_) => q_.lte(q_.field("startTime"), args.startBefore!));
    }
    return await q.order("asc").collect();
  },
});

export const create = mutation({
  args: {
    title: v.string(),
    description: v.optional(v.string()),
    startTime: v.number(),
    endTime: v.number(),
    type: v.string(),
    color: v.optional(v.string()),
    allDay: v.optional(v.boolean()),
  },
  handler: async (ctx, args) => {
    return await ctx.db.insert("calendarEvents", args);
  },
});

export const remove = mutation({
  args: { id: v.id("calendarEvents") },
  handler: async (ctx, args) => {
    await ctx.db.delete(args.id);
  },
});
