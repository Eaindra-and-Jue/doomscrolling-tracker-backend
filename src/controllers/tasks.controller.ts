import type { RequestHandler } from "express";
import { prisma } from "../db/prisma.ts";

const taskStatuses = ["pending", "completed"] as const;
type TaskStatus = (typeof taskStatuses)[number];

type TaskBody = {
  title?: unknown;
  status?: unknown;
};

function getTaskBody(request: Parameters<RequestHandler>[0]): TaskBody | null {
  const body = request.body;
  return typeof body === "object" && body !== null && !Array.isArray(body) ? body as TaskBody : null;
}

function getTaskOwnerId(request: Parameters<RequestHandler>[0]): string | null {
  return request.authUser ? String(request.authUser.id) : null;
}

function parsePositiveInteger(value: unknown): number | null {
  const parsed = typeof value === "number" ? value : Number(value);
  return Number.isInteger(parsed) && parsed > 0 ? parsed : null;
}

function isTaskStatus(value: unknown): value is TaskStatus {
  return typeof value === "string" && taskStatuses.includes(value as TaskStatus);
}

export const listTasks: RequestHandler = async (request, response, next) => {
  try {
    const page = request.query.page === undefined ? 1 : parsePositiveInteger(request.query.page);
    const limit = request.query.limit === undefined ? 20 : parsePositiveInteger(request.query.limit);
    const status = request.query.status;

    if (!page || !limit || limit > 100) {
      response.status(400).json({ error: "page and limit must be positive integers; limit must not exceed 100" });
      return;
    }

    if (status !== undefined && !isTaskStatus(status)) {
      response.status(400).json({ error: "status must be pending, or completed" });
      return;
    }

    const userId = getTaskOwnerId(request);
    if (!userId) {
      response.status(401).json({ error: "Invalid authentication token" });
      return;
    }
    const where = { userId, ...(status ? { status } : {}) };
    const [tasks, total] = await Promise.all([
      prisma.task.findMany({
        where,
        orderBy: [{ position: "asc" }, { id: "asc" }],
        skip: (page - 1) * limit,
        take: limit,
      }),
      prisma.task.count({ where }),
    ]);

    response.json({ tasks, pagination: { page, limit, total, totalPages: Math.ceil(total / limit) } });
  } catch (error) {
    next(error);
  }
};

export const createTask: RequestHandler = async (request, response, next) => {
  try {
    const body = getTaskBody(request);
    if (!body) {
      response.status(400).json({ error: "title must be a non-empty string" });
      return;
    }
    const { title, status } = body;
    const userId = getTaskOwnerId(request);
    if (!userId) {
      response.status(401).json({ error: "Invalid authentication token" });
      return;
    }
    if (typeof title !== "string" || title.trim().length === 0) {
      response.status(400).json({ error: "title must be a non-empty string" });
      return;
    }
    if (status !== undefined && !isTaskStatus(status)) {
      response.status(400).json({ error: "status must be pending, or completed" });
      return;
    }

    const task = await prisma.task.create({
      data: { userId, title: title.trim(), ...(status ? { status } : {}) },
    });
    response.status(201).json({ task });
  } catch (error) {
    next(error);
  }
};

export const getTask: RequestHandler = async (request, response, next) => {
  try {
    const id = parsePositiveInteger(request.params.id);
    if (!id) {
      response.status(400).json({ error: "id must be a positive integer" });
      return;
    }
    const userId = getTaskOwnerId(request);
    if (!userId) {
      response.status(401).json({ error: "Invalid authentication token" });
      return;
    }
    const task = await prisma.task.findFirst({ where: { id, userId } });
    if (!task) {
      response.status(404).json({ error: "Task not found" });
      return;
    }
    response.json({ task });
  } catch (error) {
    next(error);
  }
};

export const updateTask: RequestHandler = async (request, response, next) => {
  try {
    const id = parsePositiveInteger(request.params.id);
    const body = getTaskBody(request);
    const { title, status } = body ?? {};
    if (!id) {
      response.status(400).json({ error: "id must be a positive integer" });
      return;
    }
    if (title === undefined && status === undefined) {
      response.status(400).json({ error: "At least one of title or status is required" });
      return;
    }
    if (title !== undefined && (typeof title !== "string" || title.trim().length === 0)) {
      response.status(400).json({ error: "title must be a non-empty string" });
      return;
    }
    if (status !== undefined && !isTaskStatus(status)) {
      response.status(400).json({ error: "status must be pending, or completed" });
      return;
    }

    const userId = getTaskOwnerId(request);
    if (!userId) {
      response.status(401).json({ error: "Invalid authentication token" });
      return;
    }
    const ownedTask = await prisma.task.findFirst({ where: { id, userId } });
    if (!ownedTask) {
      response.status(404).json({ error: "Task not found" });
      return;
    }
    const task = await prisma.task.update({
      where: { id },
      data: {
        ...(title !== undefined ? { title: title.trim() } : {}),
        ...(status !== undefined ? { status } : {}),
      },
    });
    response.json({ task });
  } catch (error) {
    next(error);
  }
};

export const deleteTask: RequestHandler = async (request, response, next) => {
  try {
    const id = parsePositiveInteger(request.params.id);
    if (!id) {
      response.status(400).json({ error: "id must be a positive integer" });
      return;
    }
    const userId = getTaskOwnerId(request);
    if (!userId) {
      response.status(401).json({ error: "Invalid authentication token" });
      return;
    }
    const ownedTask = await prisma.task.findFirst({ where: { id, userId } });
    if (!ownedTask) {
      response.status(404).json({ error: "Task not found" });
      return;
    }
    await prisma.task.delete({ where: { id } });
    response.status(204).send();
  } catch (error) {
    next(error);
  }
};
