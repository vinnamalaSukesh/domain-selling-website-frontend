'use client';

import React from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { Typography } from 'antd';

const { Title } = Typography;

// Backend URL configuration
const BACKEND_URL = process.env.NEXT_PUBLIC_BACKEND_URL || 'http://localhost:8000';

// Helper functions
const isTextNode = (node) => {
  return typeof node === 'object' && node !== null && 'text' in node;
};

const hasChildren = (node) => {
  return typeof node === 'object' && node !== null && 'children' in node && Array.isArray(node.children);
};

// Table Renderer Component
const TableRenderer = ({ table, index }) => {
  if (!table || !table.headers || !table.rows) return null;

  return (
    <div className="my-12 mx-auto max-w-full">
      <div className="overflow-hidden rounded-lg shadow-lg border border-gray-200">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-300">
            <thead className="bg-gradient-to-r from-blue-50 to-indigo-50">
              <tr>
                {table.headers.map((header, idx) => (
                  <th
                    key={header.id || `th-${index}-${idx}`}
                    className="px-6 py-4 text-left text-xs font-bold text-blue-900 uppercase tracking-wider border-b-2 border-blue-100"
                  >
                    {header.header}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {table.rows.map((row, rowIdx) => (
                <tr 
                  key={row.id || `tr-${index}-${rowIdx}`} 
                  className={`${rowIdx % 2 === 0 ? 'bg-white' : 'bg-gray-50'} hover:bg-blue-50 transition-colors duration-150`}
                >
                  {row.cells && row.cells.map((cell, cellIdx) => (
                    <td
                      key={cell.id || `td-${index}-${rowIdx}-${cellIdx}`}
                      className="px-6 py-4 text-xs md:text-sm text-gray-700 font-normal"
                      style={{ textAlign: 'justify' }}
                    >
                      {cell.value}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

// Image/Upload Renderer Component
const ImageRenderer = ({ upload, index }) => {
  if (!upload || !upload.url) return null;

  const imageUrl = upload.url.startsWith('http') ? upload.url : `${BACKEND_URL}${upload.url}`;
  const altText = upload.alt || upload.filename || 'Uploaded image';
  const caption = upload.caption;

  return (
    <figure className="my-10">
      <div className="relative w-full overflow-hidden rounded-xl shadow-sm" style={{ aspectRatio: `${upload.width || 16}/${upload.height || 9}` }}>
        <Image
          src={imageUrl}
          alt={altText}
          fill
          sizes="(max-width: 768px) 100vw, (max-width: 1200px) 80vw, 1000px"
          className="object-contain"
          onError={(e) => {
            e.target.onerror = null;
            e.target.src = 'https://placehold.co/800x500/cccccc/333333?text=Image+Not+Found';
          }}
        />
      </div>
      {caption && (
        <figcaption className="text-center text-base text-gray-500 mt-3 italic">{caption}</figcaption>
      )}
    </figure>
  );
};

// Render inline text with formatting
const renderTextNode = (node, key) => {
  if (!isTextNode(node)) return null;

  let content = node.text;

  // Apply formatting
  if (node.bold) content = <strong key={`bold-${key}`} className="font-medium text-gray-800">{content}</strong>;
  if (node.italic) content = <em key={`italic-${key}`}>{content}</em>;
  if (node.underline) content = <u key={`underline-${key}`}>{content}</u>;
  if (node.strikethrough) content = <s key={`strikethrough-${key}`}>{content}</s>;
  if (node.code) {
    content = (
      <code key={`code-${key}`} className="bg-gray-100 border border-gray-300 px-2 py-0.5 rounded text-sm font-mono text-gray-800">
        {content}
      </code>
    );
  }

  return content;
};

// Helper function to create slug from text
const createSlug = (text) => {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .trim();
};

// Helper function to detect numbered outline patterns
const detectOutlinePattern = (text) => {
  // Patterns for different outline levels
  const patterns = [
    /^(\d+)\s+(.+)$/,           // "1 Title"
    /^(\d+\.\d+)\s+(.+)$/,      // "1.1 Subtitle"
    /^(\d+\.\d+\.\d+)\s+(.+)$/, // "1.1.1 Sub-subtitle"
  ];
  
  for (const pattern of patterns) {
    const match = text.match(pattern);
    if (match) {
      const level = match[1].split('.').length;
      const slug = createSlug(match[2]);
      return { number: match[1], content: match[2], level, slug };
    }
  }
  return null;
};

// Render children nodes recursively
const renderChildren = (children) => {
  if (!children || !Array.isArray(children)) return null;

  return children.map((child, idx) => {
    const key = `child-${idx}`;

    // Handle text nodes
    if (isTextNode(child)) {
      // Check if this is an outline-style numbered text
      const outlineMatch = detectOutlinePattern(child.text);
      if (outlineMatch) {
        const styles = {
          1: {
            container: 'mt-6 mb-3',
            number: 'text-base md:text-lg font-medium text-blue-600',
            content: 'text-base md:text-lg font-medium text-gray-800'
          },
          2: {
            container: 'mt-4 mb-2 ml-4',
            number: 'text-sm md:text-base font-normal text-blue-500',
            content: 'text-sm md:text-base font-normal text-gray-700'
          },
          3: {
            container: 'mt-3 mb-2 ml-8',
            number: 'text-xs md:text-sm font-normal text-blue-400',
            content: 'text-xs md:text-sm text-gray-600'
          }
        };
        
        const levelStyle = styles[outlineMatch.level] || styles[3];
        
        return (
          <div key={key} id={outlineMatch.slug} className={`${levelStyle.container} flex items-baseline gap-3 scroll-mt-20`}>
            <span className={`${levelStyle.number} shrink-0`}>{outlineMatch.number}</span>
            <span className={levelStyle.content}>{outlineMatch.content}</span>
          </div>
        );
      }
      
      return <React.Fragment key={key}>{renderTextNode(child, key)}</React.Fragment>;
    }

    // Handle link nodes
    if (hasChildren(child) && child.type === 'link' && child.url) {
      return (
        <Link
          href={child.url}
          key={key}
          className="text-blue-600 hover:text-blue-700 underline underline-offset-2 transition-colors"
          target={child.newTab ? '_blank' : undefined}
          rel={child.newTab ? 'noopener noreferrer' : undefined}
        >
          {renderChildren(child.children)}
        </Link>
      );
    }

    // Handle nested elements
    if (hasChildren(child)) {
      return renderNode(child, key);
    }

    return null;
  });
};

// Main node renderer
const renderNode = (node, key) => {
  if (!node) return null;

  // Handle different node types
  switch (node.type) {
    // Paragraph
    case 'paragraph':
      return (
        <p key={key} className="text-gray-600 leading-relaxed mb-4 text-sm md:text-base" style={{ textAlign: 'justify' }}>
          {renderChildren(node.children)}
        </p>
      );

    // Headings
    case 'heading':
      const level = Math.min(Math.max(node.level || 2, 1), 6);
      const headingClasses = {
        1: 'text-xl md:text-2xl font-normal text-gray-800 mt-8 mb-4',
        2: 'text-lg md:text-xl font-normal text-gray-800 mt-6 mb-3',
        3: 'text-base md:text-lg font-normal text-gray-700 mt-6 mb-3',
        4: 'text-sm md:text-base font-normal text-gray-700 mt-4 mb-2',
        5: 'text-sm md:text-base font-normal text-gray-600 mt-4 mb-2',
        6: 'text-xs md:text-sm font-normal text-gray-600 mt-3 mb-2'
      };
      
      // Extract text content for ID
      const headingText = node.children?.map(child => child.text || '').join('') || '';
      const headingId = createSlug(headingText);

      return (
        <Title level={level} key={key} id={headingId} className={`${headingClasses[level]} scroll-mt-24`}>
          {renderChildren(node.children)}
        </Title>
      );

    // Lists
    case 'list':
      const ListTag = node.listType === 'bullet' ? 'ul' : 'ol';
      const listClass = node.listType === 'bullet' 
        ? 'list-disc ml-6 my-4 space-y-2'
        : 'list-decimal ml-6 my-4 space-y-2';

      return (
        <ListTag key={key} className={listClass}>
          {node.children?.map((item, idx) => renderNode(item, `${key}-${idx}`))}
        </ListTag>
      );

    // List items
    case 'listitem':
      return (
        <li key={key} className="text-gray-600 leading-relaxed text-sm md:text-base pl-2" style={{ textAlign: 'justify' }}>
          {renderChildren(node.children)}
        </li>
      );

    // Block quotes
    case 'quote':
      return (
        <blockquote key={key} className="border-l-4 border-gray-300 pl-6 my-6 py-4 bg-gray-50 rounded-r-lg">
          <p className="text-sm md:text-base text-gray-600 italic leading-relaxed" style={{ textAlign: 'justify' }}>
            {renderChildren(node.children)}
          </p>
        </blockquote>
      );

    // Code blocks
    case 'code':
      return (
        <pre key={key} className="bg-gray-900 text-gray-100 p-6 rounded-xl overflow-x-auto my-8 shadow-lg">
          <code className="text-sm font-mono leading-relaxed">
            {node.children?.map((child) => child.text).join('')}
          </code>
        </pre>
      );

    // Horizontal rule
    case 'horizontalrule':
      return <hr key={key} className="my-12 border-gray-200" />;

    // Images/Uploads
    case 'upload':
      return <ImageRenderer key={key} upload={node.value} index={key} />;

    // Custom table node
    case 'relationship':
      if (node.relationTo === 'tables' && node.value) {
        return <TableRenderer key={key} table={node.value} index={key} />;
      }
      return null;

    // Indent (for nested content)
    case 'indent':
      return (
        <div key={key} className="ml-8">
          {renderChildren(node.children)}
        </div>
      );

    // Default case for unknown types
    default:
      if (hasChildren(node)) {
        return <div key={key}>{renderChildren(node.children)}</div>;
      }
      return null;
  }
};

// Main RichTextRenderer component
const RichTextRenderer = ({ content }) => {
  if (!content || !Array.isArray(content)) {
    return null;
  }

  return (
    <div className="max-w-none">
      {content.map((block, blockIdx) => {
        if (block.content && block.content.root && Array.isArray(block.content.root.children)) {
          const nodes = block.content.root.children;
          
          return (
            <div key={`block-${blockIdx}`}>
              {nodes.map((node, nodeIdx) =>
                renderNode(node, `${blockIdx}-${nodeIdx}`)
              )}
            </div>
          );
        }

        // Handle direct node format
        if (block.type) {
          return renderNode(block, `direct-${blockIdx}`);
        }

        return null;
      })}
    </div>
  );
};

export default RichTextRenderer;