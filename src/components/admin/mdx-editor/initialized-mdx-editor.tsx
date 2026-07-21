'use client';

import { forwardRef } from 'react';
import {
  BlockTypeSelect,
  BoldItalicUnderlineToggles,
  CreateLink,
  DiffSourceToggleWrapper,
  InsertCodeBlock,
  InsertImage,
  InsertThematicBreak,
  ListsToggle,
  MDXEditor,
  Separator,
  UndoRedo,
  codeBlockPlugin,
  diffSourcePlugin,
  headingsPlugin,
  imagePlugin,
  linkDialogPlugin,
  linkPlugin,
  listsPlugin,
  markdownShortcutPlugin,
  quotePlugin,
  tablePlugin,
  thematicBreakPlugin,
  toolbarPlugin,
  type MDXEditorMethods,
  type MDXEditorProps,
} from '@mdxeditor/editor';
import '@mdxeditor/editor/style.css';
import '@/components/admin/mdx-editor/editor-styles.css';
import { uploadContentImage } from '@/lib/media/upload-content-image';
import { InsertTableWithSize } from '@/components/admin/mdx-editor/insert-table-with-size';
import { plainTextCodeEditorDescriptor } from '@/components/admin/mdx-editor/plain-text-code-editor';

const InitializedMDXEditor = forwardRef<MDXEditorMethods, MDXEditorProps>(
  function InitializedMDXEditor(props, ref) {
    return (
      <MDXEditor
        plugins={[
          headingsPlugin(),
          listsPlugin(),
          quotePlugin(),
          thematicBreakPlugin(),
          markdownShortcutPlugin(),
          linkPlugin(),
          linkDialogPlugin(),
          tablePlugin(),
          codeBlockPlugin({
            defaultCodeBlockLanguage: 'text',
            codeBlockEditorDescriptors: [plainTextCodeEditorDescriptor],
          }),
          imagePlugin({
            imageUploadHandler: (file) => uploadContentImage(file),
            allowSetImageDimensions: true,
            disableImageResize: false,
          }),
          diffSourcePlugin({ viewMode: 'rich-text' }),
          toolbarPlugin({
            toolbarContents: () => (
              <DiffSourceToggleWrapper options={['rich-text', 'source']}>
                <UndoRedo />
                <Separator />
                <BoldItalicUnderlineToggles />
                <Separator />
                <BlockTypeSelect />
                <Separator />
                <ListsToggle />
                <Separator />
                <CreateLink />
                <InsertImage />
                <InsertTableWithSize />
                <InsertCodeBlock />
                <InsertThematicBreak />
              </DiffSourceToggleWrapper>
            ),
          }),
        ]}
        contentEditableClassName="mdx-admin-editor-content min-h-[280px] px-4 py-3 font-sans text-sm leading-relaxed text-slate-800"
        {...props}
        ref={ref}
      />
    );
  },
);

InitializedMDXEditor.displayName = 'InitializedMDXEditor';

export default InitializedMDXEditor;
