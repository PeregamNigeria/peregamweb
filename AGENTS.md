<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.
<!-- LOVABLE:END -->

# AGENTS.md

- Public catalog data (products, categories, settings, showrooms) is read with the browser Supabase client via TanStack Query `queryOptions` in `src/lib/data.ts`; why: RLS exposes only published/active rows, so loaders can SSR without secrets.
- Public form submissions (enquiries, quotes, dealer applications) go through `createServerFn` handlers in `src/lib/*.functions.ts` using the service-role client; why: anon users have no insert rights, so validation and writes stay server-side.
- Admin area lives under `/admin` with an inline sign-in; writes use the browser client and are authorised by `has_role(auth.uid(),'admin')` RLS; why: authorization is enforced in the database, not the UI. The first account created becomes admin via trigger.
- Categories, enquiry types, showrooms, leaders and certifications are database-driven; never hardcode these lists in the frontend; why: owners manage them without code changes.
- The quote basket is a React context persisted to localStorage (`src/lib/quote.tsx`); every product UI reads it so quantities stay in sync.
- Product images upload to the private `product-images` bucket and are stored as long-lived signed URLs; why: the workspace blocks public buckets.
- Colors use semantic tokens; the legacy `leaf` token aliases primary and accent roles have separate tokens; why: global retheming keeps existing interfaces consistent.
- BrandLogo, PartnerLockup and BrandPattern are shared presentation components using uploaded asset pointers; favicon is a real square file in public; why: supplied marks remain unchanged and attribution stays consistent.
- Public and admin product discovery is tile-only; legacy catalog/detail URLs redirect using settings-backed legacy slugs; draft furniture and historic quote snapshots remain untouched; why: removal does not destroy recoverable data or old requests.
- Company contacts and team publication/groups are maintained in existing site_settings; the primary_phone setting drives WhatsApp and showroom phone falls back to it; why: changes flow through all contact surfaces without schema changes.
- Settings queries normalize fetched data and cached/loader snapshots through the same selector; why: older live-preview state cannot omit newly added contact arrays and crash shared views.
- New dealer references are deterministic per event token and UTC year; why: retries remain idempotent without changing existing references.
- Email notifications are not wired yet; submissions are saved with `email_status = awaiting_email_setup` until a sender domain is configured.

- Completed projects use the published-only projects query and existing admin RLS; why: unpublished work never appears publicly.
- Product type and look use existing category links, while needs_review is admin-only; why: uncertain specifications remain blank and editable without new taxonomy.
- Company credentials and business units live in normalized site_settings.company; structured data uses those same settings and showroom rows; why: visible information and SEO stay aligned.
- On database reset, explicitly run scripts/revision-content.sql then scripts/content-fine-tuning.sql through the data tools after schema migrations (it is not run on page load or automatically); why: real collections return and placeholders remain unpublished without rewriting historical quote snapshots.
- Router dehydrate/hydrate transfers TanStack Query cache for SSR; why: initial client markup and settings must match server output without an incompatible integration package.
- Staff-page metadata is generated through adminHead; why: each content page has its own title without repeating the same metadata block.

- Home-only presentation lives in components/home, with global semantic visual tokens and unchanged shared quote controls; why: redesigns cannot alter catalogue data or other page layouts.
- About-only presentation lives in components/about; values and manpower levels extend site_settings.company while team uses existing leaders and publication/group settings; why: the redesign keeps all approved content editable without changing other page layouts.

- Collection filters are child category rows linked to a look through parent_id and products through product_categories; why: owners can rename or move collections using the existing category admin.
- Individual leaders have database-enforced published visibility alongside the global team setting; why: unpublished staff remain recoverable by administrators but inaccessible publicly.
