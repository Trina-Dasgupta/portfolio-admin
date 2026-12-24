import CollectionEditor from "@/components/collection/CollectionEditor";

export default async function EditAchievementsPage({ params }) {
  const { id } = await params;
  return <CollectionEditor key={id} name="achievements" id={id} />;
}
