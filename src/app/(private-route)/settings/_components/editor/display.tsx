// components/Display.tsx
import { useEditorStore } from './_hooks/use-editor-store'

export default function Display() {
  const content = useEditorStore((state) => state.content)

  return (
    <div className="p-4 mt-6 border rounded shadow max-w-2xl mx-auto bg-white">
      <h2 className="text-lg font-semibold mb-2">Preview</h2>
      <div
        className="prose"
        dangerouslySetInnerHTML={{ __html: content }}
      />
    </div>
  )
}
