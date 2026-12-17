import mongoose from "mongoose";
import request from "supertest";
import { MongoMemoryServer } from "mongodb-memory-server";
import app from "../src/app.js";
import Snippet from "../src/models/Snippet.js";

let mongoServer;

beforeAll(async () => {
  mongoServer = await MongoMemoryServer.create();
  await mongoose.connect(mongoServer.getUri());
});

afterEach(async () => {
  await Snippet.deleteMany({});
});

afterAll(async () => {
  await mongoose.connection.dropDatabase();
  await mongoose.connection.close();
  await mongoServer.stop();
});

describe("Snippets API", () => {
  test("POST /api/v1/snippets creates a snippet and returns 201", async () => {
    const res = await request(app)
      .post("/api/v1/snippets")
      .send({
        title: "Array Chunk Utility",
        language: "JavaScript",
        code: "const chunk = (arr, n) => arr.slice(0, n);",
        tags: ["arrays", "js"],
      });

    expect(res.status).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.data.title).toBe("Array Chunk Utility");
    expect(res.body.data._id).toBeDefined();
  });

  test("POST /api/v1/snippets returns 400 when required fields are missing", async () => {
    const res = await request(app).post("/api/v1/snippets").send({
      language: "Python",
    });

    expect(res.status).toBe(400);
    expect(res.body.success).toBe(false);
  });

  test("GET /api/v1/snippets filters by language", async () => {
    await Snippet.create([
      { title: "JS Snippet", language: "JavaScript", code: "console.log(1)" },
      { title: "Py Snippet", language: "Python", code: "print(1)" },
    ]);

    const res = await request(app).get("/api/v1/snippets?language=Python");

    expect(res.status).toBe(200);
    expect(res.body.data).toHaveLength(1);
    expect(res.body.data[0].title).toBe("Py Snippet");
  });

  test("GET /api/v1/snippets/:id returns 400 for invalid ObjectId", async () => {
    const res = await request(app).get("/api/v1/snippets/not-a-valid-id");

    expect(res.status).toBe(400);
    expect(res.body.success).toBe(false);
  });

  test("PUT and DELETE /api/v1/snippets/:id update and remove a snippet", async () => {
    const created = await Snippet.create({
      title: "Temp Snippet",
      language: "Bash",
      code: "echo hi",
    });

    const updated = await request(app)
      .put(`/api/v1/snippets/${created._id}`)
      .send({ isFavorite: true });

    expect(updated.status).toBe(200);
    expect(updated.body.data.isFavorite).toBe(true);

    const deleted = await request(app).delete(`/api/v1/snippets/${created._id}`);
    expect(deleted.status).toBe(200);

    const afterDelete = await request(app).get(`/api/v1/snippets/${created._id}`);
    expect(afterDelete.status).toBe(404);
  });
});
