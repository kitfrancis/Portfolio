-- Move existing rows into their correct categories.
INSERT INTO "Language" ("id", "name", "updatedAt")
SELECT gen_random_uuid()::text, "name", CURRENT_TIMESTAMP
FROM "backendStack"
WHERE lower("name") IN ('javascript', 'typescript', 'python')
  AND NOT EXISTS (
    SELECT 1 FROM "Language"
    WHERE lower("Language"."name") = lower("backendStack"."name")
  );

DELETE FROM "backendStack"
WHERE lower("name") IN ('javascript', 'typescript', 'python');

INSERT INTO "mobileStack" ("id", "name", "updatedAt")
SELECT gen_random_uuid()::text, "name", CURRENT_TIMESTAMP
FROM "frontendStack"
WHERE lower("name") IN ('react native', 'flutter')
  AND NOT EXISTS (
    SELECT 1 FROM "mobileStack"
    WHERE lower("mobileStack"."name") = lower("frontendStack"."name")
  );

DELETE FROM "frontendStack"
WHERE lower("name") IN ('react native', 'flutter');

-- Seed the exact defaults shown on the public page.
INSERT INTO "Language" ("id", "name", "updatedAt")
SELECT gen_random_uuid()::text, defaults."name", CURRENT_TIMESTAMP
FROM (VALUES ('JavaScript'), ('TypeScript'), ('Python')) AS defaults("name")
WHERE NOT EXISTS (
  SELECT 1 FROM "Language"
  WHERE lower("Language"."name") = lower(defaults."name")
);

INSERT INTO "frontendStack" ("id", "name", "updatedAt")
SELECT gen_random_uuid()::text, defaults."name", CURRENT_TIMESTAMP
FROM (VALUES ('Next.js'), ('Vite'), ('HTML'), ('CSS'), ('Tailwind CSS'), ('Bootstrap'), ('ShadcnUI')) AS defaults("name")
WHERE NOT EXISTS (
  SELECT 1 FROM "frontendStack"
  WHERE lower("frontendStack"."name") = lower(defaults."name")
);

INSERT INTO "mobileStack" ("id", "name", "updatedAt")
SELECT gen_random_uuid()::text, defaults."name", CURRENT_TIMESTAMP
FROM (VALUES ('React Native'), ('Flutter')) AS defaults("name")
WHERE NOT EXISTS (
  SELECT 1 FROM "mobileStack"
  WHERE lower("mobileStack"."name") = lower(defaults."name")
);

INSERT INTO "backendStack" ("id", "name", "updatedAt")
SELECT gen_random_uuid()::text, defaults."name", CURRENT_TIMESTAMP
FROM (VALUES ('Node.js'), ('Convex'), ('Prisma'), ('PostgreSQL'), ('MySQL'), ('MongoDB')) AS defaults("name")
WHERE NOT EXISTS (
  SELECT 1 FROM "backendStack"
  WHERE lower("backendStack"."name") = lower(defaults."name")
);

INSERT INTO "devOpsStack" ("id", "name", "updatedAt")
SELECT gen_random_uuid()::text, defaults."name", CURRENT_TIMESTAMP
FROM (VALUES ('Git'), ('GitHub'), ('Docker'), ('Vercel'), ('npm'), ('VS Code'), ('Figma')) AS defaults("name")
WHERE NOT EXISTS (
  SELECT 1 FROM "devOpsStack"
  WHERE lower("devOpsStack"."name") = lower(defaults."name")
);

INSERT INTO "aiTool" ("id", "name", "updatedAt")
SELECT gen_random_uuid()::text, defaults."name", CURRENT_TIMESTAMP
FROM (VALUES ('Copilot'), ('Claude')) AS defaults("name")
WHERE NOT EXISTS (
  SELECT 1 FROM "aiTool"
  WHERE lower("aiTool"."name") = lower(defaults."name")
);

INSERT INTO "gameDevStack" ("id", "name", "updatedAt")
SELECT gen_random_uuid()::text, defaults."name", CURRENT_TIMESTAMP
FROM (VALUES ('Unity')) AS defaults("name")
WHERE NOT EXISTS (
  SELECT 1 FROM "gameDevStack"
  WHERE lower("gameDevStack"."name") = lower(defaults."name")
);
