-- Public accounts need a role that grants no admin access.
ALTER TYPE "UserRole" ADD VALUE IF NOT EXISTS 'USER';
