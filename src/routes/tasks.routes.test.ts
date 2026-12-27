import request from "supertest";
import jwt from "jsonwebtoken";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  createTask: vi.fn(),
  findTask: vi.fn(),
  updateTask: vi.fn(),
  deleteTask: vi.fn(),
  findManyTasks: vi.fn(),
  countTasks: vi.fn(),
}));

vi.mock("../db/prisma.ts", () => ({
  prisma: {
    task: {
      create: mocks.createTask,
      findFirst: mocks.findTask,
      update: mocks.updateTask,
      delete: mocks.deleteTask,
      findMany: mocks.findManyTasks,
      count: mocks.countTasks,
    },
  },
}));

const { app } = await import("../app.ts");

describe("task routes", () => {
  beforeEach(() => {
    process.env.JWT_SECRET = "test-secret";
  });

  afterEach(() => {
    delete process.env.JWT_SECRET;
  });

  it("returns 400 for create requests without a JSON body", async () => {
    const token = jwt.sign({ username: "testuser", email: "test@example.com" }, "test-secret", { subject: "1" });

    const response = await request(app)
      .post("/api/tasks/")
      .set("Authorization", `Bearer ${token}`);

    expect(response.status).toBe(400);
    expect(response.body).toEqual({ error: "title must be a non-empty string" });
    expect(mocks.createTask).not.toHaveBeenCalled();
  });

  it("returns 400 for update requests without a JSON body", async () => {
    const token = jwt.sign({ username: "testuser", email: "test@example.com" }, "test-secret", { subject: "1" });

    const response = await request(app)
      .put("/api/tasks/1")
      .set("Authorization", `Bearer ${token}`);

    expect(response.status).toBe(400);
    expect(response.body).toEqual({ error: "At least one of title or status is required" });
    expect(mocks.findTask).not.toHaveBeenCalled();
  });
});
