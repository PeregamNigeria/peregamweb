# Approved catalogue reset content

After a database reset and application of all schema migrations, explicitly apply `revision-content.sql` through the Lovable Cloud data query tool. The file is not an application startup hook and is not automatically executed by Drizzle.

Then explicitly apply `content-fine-tuning.sql` through the same tool. It idempotently creates the 39 listed collection entries (37 new products), applies the latest featured order and contacts, updates showroom visibility, and restores the approved team additions. Routine deployments must not rerun these content revisions over owner edits.

It preserves product IDs and quotation snapshots, makes sample products draft, inserts the five approved quote-only collections if absent, links existing category rows, and inserts company defaults only when missing. Never replace owner-edited collection or company data on a routine deployment.
