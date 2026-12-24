import CollectionEditor from "@/components/collection/CollectionEditor";

export default async function EditBlogsPage({ params }) {
  const { id } = await params;
  return <CollectionEditor key={id} name="blogs" id={id} />;
}
