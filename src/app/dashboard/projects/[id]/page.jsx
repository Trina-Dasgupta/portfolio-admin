import CollectionEditor from "@/components/collection/CollectionEditor";

export default async function EditProjectsPage({ params }) {
  const { id } = await params;
  return <CollectionEditor key={id} name="projects" id={id} />;
}
