begin;

alter table public.categories
  add column parent_id uuid;

alter table public.categories
  add constraint categories_parent_id_fkey
    foreign key (parent_id)
    references public.categories (id)
    on update cascade
    on delete restrict,
  add constraint categories_cannot_parent_itself
    check (parent_id is null or parent_id <> id);

create index categories_parent_id_idx
  on public.categories (parent_id);

comment on column public.categories.parent_id is
  'Categoría superior. Un valor nulo identifica una macrocategoría.';

commit;
