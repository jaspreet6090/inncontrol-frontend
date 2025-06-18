// components/Editor.tsx
import { useEditor, EditorContent } from '@tiptap/react'
import StarterKit from '@tiptap/starter-kit'
import { useEffect } from 'react'
import { useEditorStore } from './_hooks/use-editor-store'

export default function Editor() {
  const setContent = useEditorStore((state) => state.setContent)

  const editor = useEditor({
    extensions: [StarterKit],
    content: '<p>Hello World!</p>',
    onUpdate: ({ editor }) => {
      setContent(editor.getHTML())
    },
  })

  return (
    <div className="p-4 border rounded shadow max-w-2xl mx-auto bg-white">
      <EditorContent editor={editor} />
    </div>
  )
}
