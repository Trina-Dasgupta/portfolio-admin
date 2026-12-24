import CollectionEditor from "@/components/collection/CollectionEditor";

export default async function EditExperiencePage({ params }) {
  const { id } = await params;
  return <CollectionEditor key={id} name="experience" id={id} />;
}
