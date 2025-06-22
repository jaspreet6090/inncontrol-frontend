"use client";

import { useState } from "react";
import TipTapEditor from "./_components/tip-tap-editor";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import styles from "./editor.module.css";
import { useEditorStore } from "./store";
import { PdfExporter } from "./_components/pdf-exporter";

export default function AgreementEditor() {
  const { content, setContent } = useEditorStore();
  const [isEditable, setIsEditable] = useState(false);

  return (
    <section>
     <div className="flex justify-end items-center gap-4 my-4">
     <PdfExporter content={content} />
      <Button onClick={() => setIsEditable(!isEditable)}>
        {isEditable ? "Preview" : "Edit"}
      </Button>
     </div>
      <TipTapEditor
        isEditable={isEditable}
        content={content}
        onChange={setContent}
        placeholder="Start writing your content here..."
        className="mb-4"
      />
    </section>
  );
}
