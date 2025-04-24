"use client";
import "@/styles/rules.css"; // Hivatkozás a CSS fájlra
import { useEffect, useState } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { Prism as SyntaxHighlighter } from "react-syntax-highlighter";
import { dark } from "react-syntax-highlighter/dist/esm/styles/hljs";
import { FiBook, FiCommand } from "react-icons/fi";

export default function RulesChannel({ CARPanel, setCARPanel, selectedRoom }) {
  const [selectedFolder, setSelectedFolder] = useState("Szabályzat");
  const [rulesContent, setRulesContent] = useState([]);
  const [error, setError] = useState(null);

  // Predefined folder structure with image src or react-icons
  const folders = [
    {
      name: "Szabályzat",
      files: ["rules.md"],
      icon: { type: "img", src: "/rules.svg" }, // Egy szerkeszthető kép URL
    },
    {
      name: "Működés",
      files: ["intro.md", "description.md"],
      icon: { type: "img", src: "/desc.svg" },
    },
    {
      name: "Fejlesztők",
      files: ["intro.md", "description.md"],
      icon: { type: "img", src: "/dev.svg" },
    },
  ];

  // Fetch markdown files for the selected folder
  useEffect(() => {
    const fetchRules = async () => {
      try {
        const folder = folders.find((f) => f.name === selectedFolder);
        if (!folder) throw new Error("Folder not found");

        const contents = await Promise.all(
          folder.files.map(async (file) => {
            const response = await fetch(`/docs/${selectedFolder}/${file}`);
            if (!response.ok) throw new Error(`Failed to fetch ${file}`);
            return response.text();
          })
        );
        setRulesContent(contents);
        setError(null);
      } catch (err) {
        console.error("Error fetching rules:", err);
        setError("Hiba a szabályzat betöltésekor.");
      }
    };

    fetchRules();
  }, [selectedFolder]);

  return (
    <div className="flex-1 flex flex-col text-white bgdef2">
      <div className="flex flex-col">
        <div className="flex justify-between items-center p-4 border-b border-gray-300">
          <div className="flex w-full justify-between space-x-6 items-center">
            <div>
              {!CARPanel && (
                <button
                  onClick={() => setCARPanel(true)}
                  className="text-white"
                >
                  <img src="/layout-left.svg" alt="Toggle Panel" />
                </button>
              )}
              <h2 className="text-lg font-semibold text-center text-white">
                {selectedRoom}
              </h2>
            </div>
            {/* Navigation Bar */}
            <div className="flex space-x-4">
              {folders.map((folder) => {
                const { icon } = folder;
                return (
                  <button
                    key={folder.name}
                    onClick={() => setSelectedFolder(folder.name)}
                    className={`p-2 rounded-full ${
                      selectedFolder === folder.name
                        ? "bg-gray-700 text-white"
                        : "text-gray-400 hover:text-white"
                    }`}
                    title={folder.name}
                  >
                    {icon.type === "img" ? (
                      <img
                        src={icon.src}
                        alt={folder.name}
                        className="w-6 h-6"
                      />
                    ) : (
                      <icon.component className="w-6 h-6" />
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
        <div className="flex w-full h-full justify-center">
          <div className="w-full max-h-[calc(100vh-149px)] p-4 overflow-auto custom-scrollbar">
            {/* Display error if fetch fails */}
            {error && (
              <div className="text-center text-red-600 mb-6">{error}</div>
            )}

            {/* Render markdown files from selected folder */}
            {rulesContent.map((content, index) => (
              <section key={index} className="mb-6">
                <div className="prose text-white">
                  <ReactMarkdown
                    remarkPlugins={[remarkGfm]}
                    components={{
                      h1: ({ node, ...props }) => (
                        <h1
                          className="text-2xl font-bold text-center text-white mb-4"
                          {...props}
                        />
                      ),
                      h2: ({ node, ...props }) => (
                        <h2
                          className="text-xl font-semibold text-gray-200"
                          {...props}
                        />
                      ),
                      h3: ({ node, ...props }) => (
                        <h3
                          className="text-lg font-semibold text-gray-300"
                          {...props}
                        />
                      ),
                      ul: ({ node, ...props }) => (
                        <ul
                          className="list-disc list-inside text-gray-200 mt-2"
                          {...props}
                        />
                      ),
                      strong: ({ node, ...props }) => (
                        <span
                          className="font-semibold text-red-600"
                          {...props}
                        />
                      ),
                      table: ({ node, ...props }) => (
                        <table
                          className="table-auto border-collapse border border-gray-600 my-4 w-full"
                          {...props}
                        />
                      ),
                      th: ({ node, ...props }) => (
                        <th
                          className="border border-gray-600 px-4 py-2 bg-gray-700 text-white font-semibold"
                          {...props}
                        />
                      ),
                      td: ({ node, ...props }) => (
                        <td
                          className="border border-gray-600 px-4 py-2 text-gray-400"
                          {...props}
                        />
                      ),
                      br: ({ node, ...props }) => (
                        <br className="my-2" {...props} />
                      ),
                      blockquote: ({ node, ...props }) => (
                        <blockquote
                          className="border-l-4 border-gray-500 pl-4 my-2 text-gray-400 italic"
                          {...props}
                        />
                      ),
                      code: ({
                        node,
                        inline,
                        className,
                        children,
                        ...props
                      }) => {
                        const match = /language-(\w+)/.exec(className || "");
                        return !inline && match ? (
                          <SyntaxHighlighter
                            style={dark}
                            language={match[1]}
                            PreTag="div"
                            className="rounded-md my-2"
                            {...props}
                          >
                            {String(children).replace(/\n$/, "")}
                          </SyntaxHighlighter>
                        ) : (
                          <code
                            className={`bgdef2 text-gray-200 rounded px-1 py-0.5 ${
                              inline ? "" : "block my-2 p-2"
                            }`}
                            {...props}
                          >
                            {children}
                          </code>
                        );
                      },
                      pre: ({ node, children, ...props }) => (
                        <pre
                          className="bgdef2 rounded-md p-4 overflow-x-auto"
                          {...props}
                        >
                          {children}
                        </pre>
                      ),
                    }}
                  >
                    {content}
                  </ReactMarkdown>
                </div>
              </section>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
