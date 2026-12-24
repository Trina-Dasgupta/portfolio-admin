import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { Code, Eye } from "lucide-react";
import ReadmeRenderer from "./ReadmeRenderer";

export default function ReadmeEditor({ id, content, onChange }) {
  return (
    <Tabs defaultValue="edit">
      <TabsList>
        <TabsTrigger value="edit">
          <Code /> Edit
        </TabsTrigger>
        <TabsTrigger value="preview">
          <Eye /> Preview
        </TabsTrigger>
      </TabsList>
      <TabsContent value="edit">
        <Textarea
          id={id}
          value={content}
          onChange={(e) => onChange(e.target.value)}
          placeholder="Write it in Markdown"
          className="field-sizing-fixed h-[60vh] resize-y font-mono"
        />
      </TabsContent>
      <TabsContent value="preview">
        <div className="h-[60vh] overflow-y-auto rounded-md border bg-[#0D1117] p-4 break-words">
          {content ? (
            <ReadmeRenderer content={content} />
          ) : (
            <p className="text-muted-foreground">Nothing to preview yet</p>
          )}
        </div>
      </TabsContent>
    </Tabs>
  );
}
