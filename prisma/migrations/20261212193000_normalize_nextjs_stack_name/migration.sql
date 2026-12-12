-- Keep the requested Next.js spelling when an older NextJs row exists.
DELETE FROM "frontendStack"
WHERE lower("name") = 'nextjs'
  AND EXISTS (
    SELECT 1 FROM "frontendStack" AS nextjs
    WHERE lower(nextjs."name") = 'next.js'
  );

UPDATE "frontendStack"
SET "name" = 'Next.js'
WHERE lower("name") = 'nextjs';
