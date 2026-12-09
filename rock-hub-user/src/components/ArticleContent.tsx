import React from 'react'
import { RichText, type JSXConvertersFunction } from '@payloadcms/richtext-lexical/react'

type LexicalNode = {
  type?: string
  text?: string
  tag?: string
  children?: LexicalNode[]
}
type LexicalContent = { root?: { children?: LexicalNode[] } }

function nodeText(node: LexicalNode): string {
  return (node.text || '') + (node.children || []).map(nodeText).join(' ')
}

function slugify(value: string) {
  return value.toLocaleLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
}

export function getTableOfContents(content: unknown) {
  const root = (content as LexicalContent | null)?.root
  const headings: Array<{ id: string; title: string; level: number }> = []
  const seen = new Map<string, number>()
  const visit = (nodes: LexicalNode[] = []) => {
    for (const node of nodes) {
      if (node.type === 'heading') {
        const title = nodeText(node).trim()
        const base = slugify(title) || `section-${headings.length + 1}`
        const duplicate = seen.get(base) || 0
        seen.set(base, duplicate + 1)
        const tag = node.tag || 'h2'
        headings.push({ id: duplicate ? `${base}-${duplicate + 1}` : base, title, level: Number(tag.slice(1)) || 2 })
      }
      visit(node.children)
    }
  }
  visit(root?.children)
  return headings
}

export function ArticleContent({ content }: { content: unknown }) {
  const headings = getTableOfContents(content)
  const converters: JSXConvertersFunction = ({ defaultConverters }) => {
    let index = 0
    return {
      ...defaultConverters,
      heading: ({ node, nodesToJSX }) => {
        const heading = headings[index++]
        const Tag = (node.tag || 'h2') as 'h1'|'h2'|'h3'|'h4'|'h5'|'h6'
        return <Tag id={heading?.id} className="article-heading">{nodesToJSX({ nodes: node.children, parent: node })}</Tag>
      },
    }
  }
  return <>
    {headings.length >= 3 && <nav className="article-toc" aria-label="Table of contents"><p className="eyebrow dark">In this article</p><ol className="mt-4 grid gap-2">{headings.map((heading,index)=><li key={`${heading.id}-${index}`} style={{paddingLeft:`${Math.max(0,heading.level-2)*14}px`}}><a href={`#${heading.id}`}>{heading.title}</a></li>)}</ol></nav>}
    <div className="article-richtext"><RichText data={content as never} converters={converters}/></div>
  </>
}
