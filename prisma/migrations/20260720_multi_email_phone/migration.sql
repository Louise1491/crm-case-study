-- Contact: replace email/phone scalar fields with JSON arrays
-- emails: [{"label":"Work","value":"..."}]
-- phones: [{"label":"Mobile","value":"..."}]

ALTER TABLE "Contact" ADD COLUMN "emails" TEXT NOT NULL DEFAULT '[]';
ALTER TABLE "Contact" ADD COLUMN "phones" TEXT NOT NULL DEFAULT '[]';

UPDATE "Contact"
SET "emails" = json_array(json_object('label', 'Work', 'value', "email"))
WHERE "email" IS NOT NULL AND "email" != '';

UPDATE "Contact"
SET "phones" = json_array(json_object('label', 'Mobile', 'value', "phone"))
WHERE "phone" IS NOT NULL AND "phone" != '';

ALTER TABLE "Contact" DROP COLUMN "email";
ALTER TABLE "Contact" DROP COLUMN "phone";
