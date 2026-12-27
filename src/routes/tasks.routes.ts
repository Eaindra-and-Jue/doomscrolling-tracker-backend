import { Router } from "express";
import { createTask, deleteTask, getTask, listTasks, updateTask } from "../controllers/tasks.controller.ts";
import { requireAuth } from "../middlewares/auth.middleware.ts";

export const taskRouter = Router();

/**
 * @openapi
 * /api/tasks:
 *   get:
 *     tags: [Tasks]
 *     summary: List the authenticated user's tasks
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: page
 *         schema: { type: integer, minimum: 1, default: 1 }
 *       - in: query
 *         name: limit
 *         schema: { type: integer, minimum: 1, maximum: 100, default: 20 }
 *       - in: query
 *         name: status
 *         schema: { $ref: '#/components/schemas/TaskStatus' }
 *     responses:
 *       '200':
 *         description: Paginated tasks
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 tasks: { type: array, items: { $ref: '#/components/schemas/Task' } }
 *                 pagination: { $ref: '#/components/schemas/Pagination' }
 *       '400': { description: Invalid query parameters, content: { application/json: { schema: { $ref: '#/components/schemas/ErrorResponse' } } } }
 *       '401': { description: Missing or invalid bearer token }
 *   post:
 *     tags: [Tasks]
 *     summary: Create a task for the authenticated user
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema: { $ref: '#/components/schemas/TaskRequest' }
 *     responses:
 *       '201': { description: Task created, content: { application/json: { schema: { type: object, properties: { task: { $ref: '#/components/schemas/Task' } } } } } }
 *       '400': { description: Invalid request, content: { application/json: { schema: { $ref: '#/components/schemas/ErrorResponse' } } } }
 *       '401': { description: Missing or invalid bearer token }
 * /api/tasks/{id}:
 *   get:
 *     tags: [Tasks]
 *     summary: Get an owned task
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: integer, minimum: 1 }
 *     responses:
 *       '200': { description: Task retrieved, content: { application/json: { schema: { type: object, properties: { task: { $ref: '#/components/schemas/Task' } } } } } }
 *       '400': { description: Invalid task ID }
 *       '401': { description: Missing or invalid bearer token }
 *       '404': { description: Task not found }
 *   put:
 *     tags: [Tasks]
 *     summary: Update an owned task
 *     description: Supply one or both of title and status.
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: integer, minimum: 1 }
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema: { $ref: '#/components/schemas/TaskUpdateRequest' }
 *     responses:
 *       '200': { description: Task updated }
 *       '400': { description: Invalid request }
 *       '401': { description: Missing or invalid bearer token }
 *       '404': { description: Task not found }
 *   delete:
 *     tags: [Tasks]
 *     summary: Delete an owned task
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: integer, minimum: 1 }
 *     responses:
 *       '204': { description: Task deleted }
 *       '400': { description: Invalid task ID }
 *       '401': { description: Missing or invalid bearer token }
 *       '404': { description: Task not found }
 */
taskRouter.use(requireAuth);
taskRouter.get("/", listTasks);
taskRouter.post("/", createTask);
taskRouter.get("/:id", getTask);
taskRouter.put("/:id", updateTask);
taskRouter.delete("/:id", deleteTask);
