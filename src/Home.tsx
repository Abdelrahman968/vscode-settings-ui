import { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import { Link } from 'react-router-dom';

// ============================================================
// TYPES
// ============================================================
type SettingType = 'boolean' | 'number' | 'select' | 'string' | 'color';

interface SettingDefinition {
  key: string;
  label: string;
  type: SettingType;
  default: boolean | number | string;
  description: string;
  options?: string[];
  min?: number;
  max?: number;
  step?: number;
  tags?: string[];
}

interface CategoryDefinition {
  id: string;
  icon: string;
  label: string;
  color: string;
  settings: SettingDefinition[];
}

type SettingsValues = Record<string, boolean | number | string>;
type ModifiedKeys = Set<string>;

interface SearchResult extends SettingDefinition {
  catColor: string;
  catLabel: string;
  catId: string;
}

type ActiveTab = 'settings' | 'json' | 'diff' | 'presets';

// ============================================================
// SCHEMA
// ============================================================
const SETTINGS_SCHEMA: CategoryDefinition[] = [
  {
    id: 'editor',
    icon: '⌨',
    label: 'Editor',
    color: '#4FC1FF',
    settings: [
      {
        key: 'editor.fontSize',
        type: 'number',
        label: 'Font Size',
        default: 14,
        min: 8,
        max: 32,
        description: 'Controls the font size in pixels.',
        tags: ['display', 'text'],
      },
      {
        key: 'editor.fontFamily',
        type: 'select',
        label: 'Font Family',
        default: "'Fira Code', monospace",
        options: [
          "'Fira Code', monospace",
          "'Cascadia Code', monospace",
          "'JetBrains Mono', monospace",
          'Consolas, monospace',
          "'Source Code Pro', monospace",
          "'IBM Plex Mono', monospace",
        ],
        description: 'Controls the font family.',
        tags: ['display', 'text'],
      },
      {
        key: 'editor.fontLigatures',
        type: 'boolean',
        label: 'Font Ligatures',
        default: false,
        description: 'Enable font ligatures for supported fonts.',
        tags: ['display', 'text'],
      },
      {
        key: 'editor.lineHeight',
        type: 'number',
        label: 'Line Height',
        default: 22,
        min: 14,
        max: 40,
        description: 'Controls the line height in pixels.',
        tags: ['display'],
      },
      {
        key: 'editor.letterSpacing',
        type: 'number',
        label: 'Letter Spacing',
        default: 0.5,
        min: -2,
        max: 5,
        step: 0.5,
        description: 'Controls the letter spacing in pixels.',
        tags: ['display', 'text'],
      },
      {
        key: 'editor.tabSize',
        type: 'number',
        label: 'Tab Size',
        default: 2,
        min: 1,
        max: 8,
        description: 'Number of spaces a tab is equal to.',
        tags: ['formatting'],
      },
      {
        key: 'editor.wordWrap',
        type: 'select',
        label: 'Word Wrap',
        default: 'off',
        options: ['off', 'on', 'wordWrapColumn', 'bounded'],
        description: 'Controls how lines should wrap.',
        tags: ['display'],
      },
      {
        key: 'editor.minimap.enabled',
        type: 'boolean',
        label: 'Minimap',
        default: true,
        description: 'Controls whether the minimap is shown.',
        tags: ['display', 'ui'],
      },
      {
        key: 'editor.formatOnSave',
        type: 'boolean',
        label: 'Format On Save',
        default: false,
        description: 'Format a file on save. A formatter must be available.',
        tags: ['formatting'],
      },
      {
        key: 'editor.formatOnPaste',
        type: 'boolean',
        label: 'Format On Paste',
        default: false,
        description:
          'Format the pasted content. A formatter must be available.',
        tags: ['formatting'],
      },
      {
        key: 'editor.cursorBlinking',
        type: 'select',
        label: 'Cursor Blinking',
        default: 'blink',
        options: ['blink', 'smooth', 'phase', 'expand', 'solid'],
        description: 'Control the cursor animation style.',
        tags: ['display', 'cursor'],
      },
      {
        key: 'editor.cursorStyle',
        type: 'select',
        label: 'Cursor Style',
        default: 'line',
        options: [
          'line',
          'block',
          'underline',
          'line-thin',
          'block-outline',
          'underline-thin',
        ],
        description: 'Controls the cursor style.',
        tags: ['display', 'cursor'],
      },
      {
        key: 'editor.cursorSmoothCaretAnimation',
        type: 'select',
        label: 'Smooth Caret',
        default: 'off',
        options: ['off', 'explicit', 'on'],
        description: 'Controls whether smooth caret animation is enabled.',
        tags: ['display', 'cursor', 'animation'],
      },
      {
        key: 'editor.smoothScrolling',
        type: 'boolean',
        label: 'Smooth Scrolling',
        default: false,
        description: 'Controls whether the editor scrolls with an animation.',
        tags: ['display', 'animation'],
      },
      {
        key: 'editor.linkedEditing',
        type: 'boolean',
        label: 'Linked Editing',
        default: false,
        description: 'Enable linked editing of HTML tags.',
        tags: ['editing'],
      },
      {
        key: 'editor.bracketPairColorization.enabled',
        type: 'boolean',
        label: 'Bracket Colorization',
        default: true,
        description: 'Enables bracket pair colorization.',
        tags: ['display', 'highlighting'],
      },
      {
        key: 'editor.guides.bracketPairs',
        type: 'select',
        label: 'Bracket Pair Guides',
        default: 'false',
        options: ['false', 'true', 'active'],
        description: 'Controls whether bracket pair guides are enabled.',
        tags: ['display'],
      },
      {
        key: 'editor.stickyScroll.enabled',
        type: 'boolean',
        label: 'Sticky Scroll',
        default: false,
        description: 'Shows the nested current scopes during the scroll.',
        tags: ['display', 'navigation'],
      },
      {
        key: 'editor.inlineSuggest.enabled',
        type: 'boolean',
        label: 'Inline Suggest',
        default: true,
        description: 'Enables inline suggestions in the editor.',
        tags: ['intellisense'],
      },
      {
        key: 'editor.wordBasedSuggestions',
        type: 'select',
        label: 'Word Based Suggestions',
        default: 'off',
        options: [
          'off',
          'currentDocument',
          'matchingDocuments',
          'allDocuments',
        ],
        description:
          'Controls which documents are used to compute word based suggestions.',
        tags: ['intellisense'],
      },
      {
        key: 'editor.suggestSelection',
        type: 'select',
        label: 'Suggest Selection',
        default: 'first',
        options: ['first', 'recentlyUsed', 'recentlyUsedByPrefix'],
        description: 'Controls how suggestions are pre-selected.',
        tags: ['intellisense'],
      },
      {
        key: 'editor.acceptSuggestionOnEnter',
        type: 'select',
        label: 'Accept On Enter',
        default: 'on',
        options: ['on', 'smart', 'off'],
        description:
          'Controls whether suggestions should be accepted on Enter.',
        tags: ['intellisense'],
      },
      {
        key: 'editor.quickSuggestionsDelay',
        type: 'number',
        label: 'Quick Suggestions Delay',
        default: 10,
        min: 0,
        max: 1000,
        description:
          'Controls the delay (ms) after which quick suggestions appear.',
        tags: ['intellisense'],
      },
      {
        key: 'editor.parameterHints.enabled',
        type: 'boolean',
        label: 'Parameter Hints',
        default: true,
        description: 'Enables a pop-up that shows parameter documentation.',
        tags: ['intellisense'],
      },
      {
        key: 'editor.renderWhitespace',
        type: 'select',
        label: 'Render Whitespace',
        default: 'none',
        options: ['none', 'boundary', 'selection', 'trailing', 'all'],
        description: 'Controls how the editor renders whitespace characters.',
        tags: ['display'],
      },
      {
        key: 'editor.lineNumbers',
        type: 'select',
        label: 'Line Numbers',
        default: 'on',
        options: ['on', 'off', 'relative', 'interval'],
        description: 'Controls the display of line numbers.',
        tags: ['display', 'ui'],
      },
      {
        key: 'editor.largeFileOptimizations',
        type: 'boolean',
        label: 'Large File Optimizations',
        default: true,
        description: 'Special handling for large files to improve performance.',
        tags: ['performance'],
      },
      {
        key: 'editor.hover.enabled',
        type: 'boolean',
        label: 'Hover',
        default: true,
        description: 'Controls whether the hover is shown.',
        tags: ['ui'],
      },
      {
        key: 'editor.suggest.showIcons',
        type: 'boolean',
        label: 'Suggest Icons',
        default: true,
        description: 'Controls whether to show or hide icons in suggestions.',
        tags: ['intellisense', 'ui'],
      },
      {
        key: 'editor.suggest.preview',
        type: 'boolean',
        label: 'Suggest Preview',
        default: false,
        description:
          "Enable or disable the rendering of the suggestion's preview.",
        tags: ['intellisense'],
      },
    ],
  },
  {
    id: 'workbench',
    icon: '⬛',
    label: 'Workbench',
    color: '#C586C0',
    settings: [
      {
        key: 'workbench.colorTheme',
        type: 'select',
        label: 'Color Theme',
        default: 'Default Dark+',
        options: [
          'Default Dark+',
          'GitHub Dark',
          'One Dark Pro',
          'Dracula',
          'Tokyo Night',
          'Catppuccin Mocha',
          'Nord',
          'Solarized Dark',
        ],
        description: 'Specifies the color theme used in the workbench.',
        tags: ['appearance'],
      },
      {
        key: 'workbench.iconTheme',
        type: 'select',
        label: 'Icon Theme',
        default: 'vs-seti',
        options: [
          'vs-seti',
          'material-icon-theme',
          'mizu',
          'vscode-icons',
          'file-icons',
        ],
        description: 'Specifies the icon theme used in the workbench.',
        tags: ['appearance'],
      },
      {
        key: 'workbench.startupEditor',
        type: 'select',
        label: 'Startup Editor',
        default: 'welcomePage',
        options: [
          'none',
          'welcomePage',
          'readme',
          'newUntitledFile',
          'welcomePageInEmptyWorkbench',
        ],
        description: 'Controls which editor is shown at startup.',
        tags: ['behavior'],
      },
      {
        key: 'workbench.editor.enablePreview',
        type: 'boolean',
        label: 'Enable Preview',
        default: true,
        description: 'Controls whether opened editors show as preview editors.',
        tags: ['behavior'],
      },
      {
        key: 'workbench.editor.empty.hint',
        type: 'select',
        label: 'Empty Editor Hint',
        default: 'text',
        options: ['text', 'hidden'],
        description: 'Controls if a hint should be shown in the empty editor.',
        tags: ['ui'],
      },
      {
        key: 'workbench.tree.indent',
        type: 'number',
        label: 'Tree Indent (px)',
        default: 8,
        min: 4,
        max: 40,
        description: 'Controls tree indentation in pixels.',
        tags: ['ui', 'display'],
      },
      {
        key: 'workbench.list.smoothScrolling',
        type: 'boolean',
        label: 'Smooth Scrolling',
        default: false,
        description: 'Controls whether lists and trees scroll smoothly.',
        tags: ['animation'],
      },
      {
        key: 'workbench.sideBar.location',
        type: 'select',
        label: 'Sidebar Location',
        default: 'left',
        options: ['left', 'right'],
        description: 'Controls the location of the primary side bar.',
        tags: ['layout'],
      },
      {
        key: 'workbench.panel.defaultLocation',
        type: 'select',
        label: 'Panel Location',
        default: 'bottom',
        options: ['bottom', 'right', 'left'],
        description: 'Controls the default location of the panel.',
        tags: ['layout'],
      },
    ],
  },
  {
    id: 'files',
    icon: '📁',
    label: 'Files',
    color: '#DCDCAA',
    settings: [
      {
        key: 'files.autoSave',
        type: 'select',
        label: 'Auto Save',
        default: 'off',
        options: ['off', 'afterDelay', 'onFocusChange', 'onWindowChange'],
        description: 'Controls auto save of editors that have unsaved changes.',
        tags: ['saving'],
      },
      {
        key: 'files.autoSaveDelay',
        type: 'number',
        label: 'Auto Save Delay (ms)',
        default: 1000,
        min: 100,
        max: 10000,
        step: 100,
        description:
          'Controls the delay in ms after which a dirty editor is saved.',
        tags: ['saving'],
      },
      {
        key: 'files.encoding',
        type: 'select',
        label: 'Encoding',
        default: 'utf8',
        options: ['utf8', 'utf8bom', 'utf16le', 'utf16be', 'windows1252'],
        description:
          'The default character set encoding to use when reading and writing files.',
        tags: ['format'],
      },
      {
        key: 'files.eol',
        type: 'select',
        label: 'End of Line',
        default: 'auto',
        options: ['auto', '\\n', '\\r\\n'],
        description: 'The default end of line character.',
        tags: ['format'],
      },
      {
        key: 'files.insertFinalNewline',
        type: 'boolean',
        label: 'Insert Final Newline',
        default: false,
        description: 'Insert a final newline when saving a file.',
        tags: ['saving', 'format'],
      },
      {
        key: 'files.trimTrailingWhitespace',
        type: 'boolean',
        label: 'Trim Trailing Whitespace',
        default: false,
        description: 'Trim trailing whitespace when saving a file.',
        tags: ['saving', 'format'],
      },
      {
        key: 'files.trimFinalNewlines',
        type: 'boolean',
        label: 'Trim Final Newlines',
        default: false,
        description:
          'Trim all newlines after the final newline at the end of a file.',
        tags: ['saving', 'format'],
      },
    ],
  },
  {
    id: 'terminal',
    icon: '>_',
    label: 'Terminal',
    color: '#4EC9B0',
    settings: [
      {
        key: 'terminal.integrated.fontSize',
        type: 'number',
        label: 'Font Size',
        default: 14,
        min: 6,
        max: 30,
        description: 'Controls the font size in pixels of the terminal.',
        tags: ['display'],
      },
      {
        key: 'terminal.integrated.fontFamily',
        type: 'select',
        label: 'Font Family',
        default: 'monospace',
        options: [
          'monospace',
          "'Fira Code', monospace",
          "'Cascadia Code', monospace",
          "'JetBrains Mono', monospace",
        ],
        description: 'Controls the font family of the terminal.',
        tags: ['display'],
      },
      {
        key: 'terminal.integrated.lineHeight',
        type: 'number',
        label: 'Line Height',
        default: 1,
        min: 1,
        max: 2,
        step: 0.1,
        description: 'Controls the line height of the terminal.',
        tags: ['display'],
      },
      {
        key: 'terminal.integrated.cursorBlinking',
        type: 'boolean',
        label: 'Cursor Blinking',
        default: false,
        description: 'Controls whether the terminal cursor blinks.',
        tags: ['cursor'],
      },
      {
        key: 'terminal.integrated.cursorStyle',
        type: 'select',
        label: 'Cursor Style',
        default: 'block',
        options: ['block', 'underline', 'line'],
        description: 'Controls the style of terminal cursor.',
        tags: ['cursor'],
      },
      {
        key: 'terminal.integrated.scrollback',
        type: 'number',
        label: 'Scrollback Lines',
        default: 1000,
        min: 100,
        max: 100000,
        step: 100,
        description:
          'Controls the maximum amount of lines the terminal keeps in its buffer.',
        tags: ['behavior'],
      },
      {
        key: 'terminal.integrated.smoothScrolling',
        type: 'boolean',
        label: 'Smooth Scrolling',
        default: false,
        description:
          'Controls whether the terminal scrolls using an animation.',
        tags: ['animation'],
      },
      {
        key: 'terminal.integrated.suggest.enabled',
        type: 'boolean',
        label: 'Shell Suggestions',
        default: false,
        description: 'Enables experimental terminal Intellisense suggestions.',
        tags: ['intellisense'],
      },
      {
        key: 'terminal.integrated.copyOnSelection',
        type: 'boolean',
        label: 'Copy On Selection',
        default: false,
        description:
          'Controls whether text selected in the terminal will be copied to the clipboard.',
        tags: ['behavior'],
      },
    ],
  },
  {
    id: 'git',
    icon: '⎇',
    label: 'Git',
    color: '#F14C4C',
    settings: [
      {
        key: 'git.enabled',
        type: 'boolean',
        label: 'Enable Git',
        default: true,
        description: 'Whether git is enabled.',
        tags: ['core'],
      },
      {
        key: 'git.autofetch',
        type: 'boolean',
        label: 'Auto Fetch',
        default: false,
        description:
          'When enabled, commits will automatically be fetched from default remote.',
        tags: ['fetch'],
      },
      {
        key: 'git.autofetchPeriod',
        type: 'number',
        label: 'Auto Fetch Period (s)',
        default: 180,
        min: 30,
        max: 3600,
        step: 30,
        description: 'Duration in seconds between each automatic git fetch.',
        tags: ['fetch'],
      },
      {
        key: 'git.confirmSync',
        type: 'boolean',
        label: 'Confirm Sync',
        default: true,
        description: 'Confirm before synchronizing git repositories.',
        tags: ['behavior'],
      },
      {
        key: 'git.enableSmartCommit',
        type: 'boolean',
        label: 'Smart Commit',
        default: false,
        description: 'Commit all changes when there are no staged changes.',
        tags: ['commit'],
      },
      {
        key: 'git.openRepositoryInParentFolders',
        type: 'select',
        label: 'Open Repo In Parent',
        default: 'prompt',
        options: ['always', 'never', 'prompt'],
        description:
          'Controls whether to open a repository automatically from parent folders.',
        tags: ['behavior'],
      },
      {
        key: 'git.showCommitInput',
        type: 'boolean',
        label: 'Show Commit Input',
        default: true,
        description:
          'Controls whether to show an inline message in the scm input.',
        tags: ['ui'],
      },
      {
        key: 'git.timeline.showAuthor',
        type: 'boolean',
        label: 'Timeline Show Author',
        default: true,
        description:
          'Controls whether to show the commit author in the timeline view.',
        tags: ['ui', 'timeline'],
      },
    ],
  },
  {
    id: 'typescript',
    icon: 'TS',
    label: 'TypeScript',
    color: '#3178C6',
    settings: [
      {
        key: 'typescript.suggest.autoImports',
        type: 'boolean',
        label: 'Auto Imports',
        default: true,
        description: 'Enable/disable automatic imports.',
        tags: ['imports', 'intellisense'],
      },
      {
        key: 'typescript.updateImportsOnFileMove.enabled',
        type: 'select',
        label: 'Update Imports on Move',
        default: 'prompt',
        options: ['prompt', 'always', 'never'],
        description:
          'Enable/disable automatic updating of import paths when you rename or move a file.',
        tags: ['imports'],
      },
      {
        key: 'typescript.inlayHints.parameterNames.enabled',
        type: 'select',
        label: 'Inlay: Param Names',
        default: 'none',
        options: ['none', 'literals', 'all'],
        description: 'Enable/disable inlay hints for parameter names.',
        tags: ['inlay', 'display'],
      },
      {
        key: 'typescript.inlayHints.returnTypes.enabled',
        type: 'boolean',
        label: 'Inlay: Return Types',
        default: false,
        description: 'Enable/disable inlay hints for implicit return types.',
        tags: ['inlay', 'display'],
      },
      {
        key: 'typescript.inlayHints.variableTypes.enabled',
        type: 'boolean',
        label: 'Inlay: Variable Types',
        default: false,
        description: 'Enable/disable inlay hints for implicit variable types.',
        tags: ['inlay', 'display'],
      },
      {
        key: 'typescript.preferences.importModuleSpecifier',
        type: 'select',
        label: 'Import Specifier',
        default: 'shortest',
        options: ['shortest', 'relative', 'non-relative', 'project-relative'],
        description: 'Preferred path style for auto imports.',
        tags: ['imports'],
      },
      {
        key: 'typescript.tsserver.maxTsServerMemory',
        type: 'number',
        label: 'Max TS Server Memory (MB)',
        default: 3072,
        min: 512,
        max: 8192,
        step: 512,
        description:
          'Set the maximum amount of memory to allocate to the TypeScript server process.',
        tags: ['performance'],
      },
      {
        key: 'typescript.disableAutomaticTypeAcquisition',
        type: 'boolean',
        label: 'Disable Auto Type Acquisition',
        default: false,
        description: 'Disables automatic type acquisition.',
        tags: ['types'],
      },
    ],
  },
  {
    id: 'prettier',
    icon: '✦',
    label: 'Prettier',
    color: '#F7BA3E',
    settings: [
      {
        key: 'prettier.semi',
        type: 'boolean',
        label: 'Semicolons',
        default: true,
        description: 'Print semicolons at the ends of statements.',
        tags: ['formatting'],
      },
      {
        key: 'prettier.singleQuote',
        type: 'boolean',
        label: 'Single Quotes',
        default: false,
        description: 'Use single quotes instead of double quotes.',
        tags: ['formatting'],
      },
      {
        key: 'prettier.tabWidth',
        type: 'number',
        label: 'Tab Width',
        default: 2,
        min: 1,
        max: 8,
        description: 'Specify the number of spaces per indentation level.',
        tags: ['formatting'],
      },
      {
        key: 'prettier.printWidth',
        type: 'number',
        label: 'Print Width',
        default: 80,
        min: 40,
        max: 200,
        description: 'Specify the line length that the printer will wrap on.',
        tags: ['formatting'],
      },
      {
        key: 'prettier.trailingComma',
        type: 'select',
        label: 'Trailing Comma',
        default: 'all',
        options: ['all', 'es5', 'none'],
        description:
          'Print trailing commas wherever possible in multi-line structures.',
        tags: ['formatting'],
      },
      {
        key: 'prettier.arrowParens',
        type: 'select',
        label: 'Arrow Parens',
        default: 'always',
        options: ['always', 'avoid'],
        description:
          'Include parentheses around a sole arrow function parameter.',
        tags: ['formatting'],
      },
      {
        key: 'prettier.useTabs',
        type: 'boolean',
        label: 'Use Tabs',
        default: false,
        description: 'Indent lines with tabs instead of spaces.',
        tags: ['formatting'],
      },
      {
        key: 'prettier.bracketSpacing',
        type: 'boolean',
        label: 'Bracket Spacing',
        default: true,
        description: 'Print spaces between brackets in object literals.',
        tags: ['formatting'],
      },
      {
        key: 'prettier.bracketSameLine',
        type: 'boolean',
        label: 'Bracket Same Line',
        default: false,
        description:
          'Put the > of a multi-line HTML element at the end of the last line.',
        tags: ['formatting'],
      },
    ],
  },
  {
    id: 'debug',
    icon: '◉',
    label: 'Debug',
    color: '#CE9178',
    settings: [
      {
        key: 'debug.inlineValues',
        type: 'select',
        label: 'Inline Values',
        default: 'off',
        options: ['off', 'on', 'auto'],
        description: 'Show variable values inline in editor while debugging.',
        tags: ['display'],
      },
      {
        key: 'debug.toolBarLocation',
        type: 'select',
        label: 'Toolbar Location',
        default: 'floating',
        options: ['floating', 'docked', 'commandCenter', 'hidden'],
        description: 'Controls the location of the debug toolbar.',
        tags: ['ui'],
      },
      {
        key: 'debug.openDebug',
        type: 'select',
        label: 'Open Debug View',
        default: 'openOnFirstSessionStart',
        options: [
          'neverOpen',
          'openOnSessionStart',
          'openOnFirstSessionStart',
          'openOnDebugBreak',
        ],
        description: 'Controls when the debug view should open.',
        tags: ['behavior'],
      },
      {
        key: 'debug.javascript.autoAttachFilter',
        type: 'select',
        label: 'JS Auto Attach',
        default: 'disabled',
        options: ['disabled', 'always', 'smart', 'onlyWithFlag'],
        description: 'Controls what processes the debugger will attach to.',
        tags: ['javascript'],
      },
      {
        key: 'debug.showBreakpointsInOverviewRuler',
        type: 'boolean',
        label: 'Breakpoints in Ruler',
        default: false,
        description:
          'Controls whether breakpoints should be shown in the overview ruler.',
        tags: ['display'],
      },
    ],
  },
  {
    id: 'search',
    icon: '⌕',
    label: 'Search',
    color: '#9CDCFE',
    settings: [
      {
        key: 'search.followSymlinks',
        type: 'boolean',
        label: 'Follow Symlinks',
        default: true,
        description: 'Controls whether to follow symlinks while searching.',
        tags: ['behavior'],
      },
      {
        key: 'search.useIgnoreFiles',
        type: 'boolean',
        label: 'Use Ignore Files',
        default: true,
        description:
          'Controls whether to use .gitignore and .ignore files when searching.',
        tags: ['filters'],
      },
      {
        key: 'search.useGlobalIgnoreFiles',
        type: 'boolean',
        label: 'Global Ignore Files',
        default: false,
        description:
          'Controls whether to use global .gitignore files when searching.',
        tags: ['filters'],
      },
      {
        key: 'search.showLineNumbers',
        type: 'boolean',
        label: 'Show Line Numbers',
        default: false,
        description:
          'Controls whether to show line numbers for search results.',
        tags: ['ui'],
      },
      {
        key: 'search.smartCase',
        type: 'boolean',
        label: 'Smart Case',
        default: false,
        description:
          'Search case-insensitively if the pattern is all lowercase.',
        tags: ['behavior'],
      },
      {
        key: 'search.exclude',
        type: 'boolean',
        label: 'Respect Exclude Settings',
        default: true,
        description:
          'Controls whether to use files.exclude setting when searching.',
        tags: ['filters'],
      },
    ],
  },
  {
    id: 'extensions',
    icon: '⬡',
    label: 'Extensions',
    color: '#B5CEA8',
    settings: [
      {
        key: 'extensions.autoUpdate',
        type: 'select',
        label: 'Auto Update',
        default: 'true',
        options: ['true', 'false', 'onlyEnabledExtensions'],
        description: 'Controls the automatic update behavior of extensions.',
        tags: ['updates'],
      },
      {
        key: 'extensions.autoCheckUpdates',
        type: 'boolean',
        label: 'Auto Check Updates',
        default: true,
        description: 'Automatically check extensions for updates.',
        tags: ['updates'],
      },
      {
        key: 'extensions.ignoreRecommendations',
        type: 'boolean',
        label: 'Ignore Recommendations',
        default: false,
        description:
          'When enabled, extension recommendation notifications are suppressed.',
        tags: ['behavior'],
      },
    ],
  },
  {
    id: 'tailwind',
    icon: '🌊',
    label: 'Tailwind CSS',
    color: '#38BDF8',
    settings: [
      {
        key: 'tailwindCSS.colorDecorators',
        type: 'boolean',
        label: 'Color Decorators',
        default: true,
        description: 'Show color decorators for Tailwind CSS color classes.',
        tags: ['ui', 'display'],
      },
      {
        key: 'tailwindCSS.showPixelEquivalents',
        type: 'boolean',
        label: 'Show Pixel Equivalents',
        default: true,
        description:
          'Show pixel equivalents alongside rem values in completions.',
        tags: ['ui'],
      },
      {
        key: 'tailwindCSS.suggestions',
        type: 'boolean',
        label: 'Suggestions',
        default: true,
        description: 'Enable/disable Tailwind CSS suggestions.',
        tags: ['intellisense'],
      },
      {
        key: 'tailwindCSS.validate',
        type: 'boolean',
        label: 'Validate',
        default: true,
        description: 'Enable/disable Tailwind CSS validation.',
        tags: ['validation'],
      },
      {
        key: 'tailwindCSS.emmetCompletions',
        type: 'boolean',
        label: 'Emmet Completions',
        default: false,
        description: 'Enable experimental Emmet-style completions.',
        tags: ['intellisense'],
      },
      {
        key: 'tailwindCSS.lint.cssConflict',
        type: 'select',
        label: 'Lint: CSS Conflict',
        default: 'warning',
        options: ['ignore', 'warning', 'error'],
        description: 'Warn when class names conflict with each other.',
        tags: ['lint'],
      },
      {
        key: 'tailwindCSS.lint.invalidApply',
        type: 'select',
        label: 'Lint: Invalid @apply',
        default: 'error',
        options: ['ignore', 'warning', 'error'],
        description:
          'Warn when an unknown or invalid class is used with @apply.',
        tags: ['lint'],
      },
      {
        key: 'tailwindCSS.lint.invalidScreen',
        type: 'select',
        label: 'Lint: Invalid Screen',
        default: 'error',
        options: ['ignore', 'warning', 'error'],
        description: 'Warn when an unknown screen name is used.',
        tags: ['lint'],
      },
    ],
  },
  {
    id: 'errorlens',
    icon: '⚠',
    label: 'Error Lens',
    color: '#FF6B6B',
    settings: [
      {
        key: 'errorLens.enabled',
        type: 'boolean',
        label: 'Enable Error Lens',
        default: true,
        description: 'Enable/disable Error Lens.',
        tags: ['core'],
      },
      {
        key: 'errorLens.fontSize',
        type: 'select',
        label: 'Font Size',
        default: '0.9em',
        options: ['0.7em', '0.8em', '0.9em', '1em', '1.1em'],
        description: 'Font size of the inline message.',
        tags: ['display'],
      },
      {
        key: 'errorLens.fontWeight',
        type: 'select',
        label: 'Font Weight',
        default: 'normal',
        options: [
          'normal',
          'bold',
          '100',
          '200',
          '300',
          '400',
          '500',
          '600',
          '700',
        ],
        description: 'Font weight of the inline message.',
        tags: ['display'],
      },
      {
        key: 'errorLens.messageBackgroundMode',
        type: 'select',
        label: 'Background Mode',
        default: 'none',
        options: ['none', 'message', 'linesWide'],
        description: 'Controls the background highlight for error messages.',
        tags: ['display'],
      },
      {
        key: 'errorLens.scrollbarHackEnabled',
        type: 'boolean',
        label: 'Scrollbar Hack',
        default: false,
        description: 'Show decorations in the scrollbar ruler.',
        tags: ['display'],
      },
    ],
  },
];

// ============================================================
// PRESETS
// ============================================================
interface Preset {
  id: string;
  name: string;
  description: string;
  emoji: string;
  values: Partial<SettingsValues>;
}

const PRESETS: Preset[] = [
  {
    id: 'mern',
    name: 'MERN Stack',
    emoji: '⚡',
    description: 'Optimized for React, Node.js, Express, MongoDB development',
    values: {
      'editor.fontSize': 14,
      'editor.fontFamily': "'Fira Code', monospace",
      'editor.fontLigatures': true,
      'editor.tabSize': 2,
      'editor.formatOnSave': true,
      'editor.wordWrap': 'on',
      'editor.bracketPairColorization.enabled': true,
      'editor.stickyScroll.enabled': true,
      'editor.inlineSuggest.enabled': true,
      'typescript.suggest.autoImports': true,
      'typescript.tsserver.maxTsServerMemory': 4096,
      'git.autofetch': true,
      'git.enableSmartCommit': true,
      'prettier.singleQuote': true,
      'prettier.semi': true,
      'prettier.trailingComma': 'es5',
      'tailwindCSS.suggestions': true,
      'tailwindCSS.validate': true,
      'errorLens.enabled': true,
      'files.autoSave': 'afterDelay',
      'debug.javascript.autoAttachFilter': 'smart',
      'debug.inlineValues': 'on',
    },
  },
  {
    id: 'minimal',
    name: 'Minimal & Clean',
    emoji: '🧘',
    description: 'Distraction-free, clean coding environment',
    values: {
      'editor.minimap.enabled': false,
      'editor.renderWhitespace': 'none',
      'editor.guides.bracketPairs': 'false',
      'editor.stickyScroll.enabled': false,
      'editor.cursorBlinking': 'solid',
      'editor.smoothScrolling': false,
      'workbench.editor.empty.hint': 'hidden',
      'workbench.startupEditor': 'none',
      'errorLens.enabled': false,
      'git.confirmSync': false,
    },
  },
  {
    id: 'performance',
    name: 'Max Performance',
    emoji: '🚀',
    description: 'Tuned for speed and large codebases',
    values: {
      'editor.minimap.enabled': false,
      'editor.largeFileOptimizations': true,
      'editor.wordBasedSuggestions': 'off',
      'editor.quickSuggestionsDelay': 100,
      'typescript.tsserver.maxTsServerMemory': 4096,
      'typescript.disableAutomaticTypeAcquisition': false,
      'extensions.autoUpdate': 'false',
      'extensions.autoCheckUpdates': false,
      'search.followSymlinks': false,
      'files.autoSave': 'onFocusChange',
      'git.autofetch': false,
    },
  },
  {
    id: 'vscode-default',
    name: 'VS Code Defaults',
    emoji: '🔷',
    description: 'Reset everything to VS Code factory defaults',
    values: {},
  },
];

// ============================================================
// HELPERS
// ============================================================
function generateJSON(
  values: SettingsValues,
  modifiedKeys: ModifiedKeys
): string {
  if (modifiedKeys.size === 0) return '{}';
  const output: Record<string, unknown> = {};
  modifiedKeys.forEach(key => {
    const val = values[key];
    if (val === 'true') output[key] = true;
    else if (val === 'false') output[key] = false;
    else output[key] = val;
  });
  return JSON.stringify(output, null, 2);
}

function getDefaults(): SettingsValues {
  const v: SettingsValues = {};
  SETTINGS_SCHEMA.forEach(cat =>
    cat.settings.forEach(s => {
      v[s.key] = s.default;
    })
  );
  return v;
}

function diffSummary(
  original: SettingsValues,
  current: SettingsValues
): Array<{
  key: string;
  from: unknown;
  to: unknown;
  catColor: string;
  label: string;
}> {
  const diffs: Array<{
    key: string;
    from: unknown;
    to: unknown;
    catColor: string;
    label: string;
  }> = [];
  Object.keys(current).forEach(key => {
    if (String(current[key]) !== String(original[key])) {
      const cat = SETTINGS_SCHEMA.find(c =>
        c.settings.some(s => s.key === key)
      );
      const setting = cat?.settings.find(s => s.key === key);
      if (setting) {
        diffs.push({
          key,
          from: original[key],
          to: current[key],
          catColor: cat?.color ?? '#fff',
          label: setting.label,
        });
      }
    }
  });
  return diffs;
}

// ============================================================
// SUB-COMPONENTS
// ============================================================
interface ToggleProps {
  value: boolean;
  onChange: (v: boolean) => void;
  color: string;
}
const Toggle: React.FC<ToggleProps> = ({ value, onChange, color }) => (
  <button
    onClick={() => onChange(!value)}
    className="relative shrink-0 rounded-full transition-all duration-300 focus:outline-none"
    style={{
      width: 40,
      height: 22,
      background: value ? color + '33' : '#21262d',
      border: `1px solid ${value ? color : '#30363d'}`,
      boxShadow: value ? `0 0 10px ${color}44` : 'none',
    }}
  >
    <span
      className="absolute rounded-full transition-all duration-300"
      style={{
        width: 14,
        height: 14,
        background: value ? color : '#484f58',
        top: 3,
        left: value ? 21 : 3,
        boxShadow: value ? `0 0 8px ${color}99` : 'none',
        transition:
          'left 0.25s cubic-bezier(0.34,1.56,0.64,1), background 0.2s',
      }}
    />
  </button>
);

interface SliderProps {
  value: number;
  onChange: (v: number) => void;
  min: number;
  max: number;
  step: number;
  color: string;
}
const Slider: React.FC<SliderProps> = ({
  value,
  onChange,
  min,
  max,
  step,
  color,
}) => {
  const pct = ((value - min) / (max - min)) * 100;
  return (
    <div className="flex items-center gap-3 flex-1">
      <div
        className="relative flex-1 h-1 rounded-full"
        style={{ background: '#21262d' }}
      >
        <div
          className="absolute left-0 top-0 h-full rounded-full transition-all"
          style={{ width: `${pct}%`, background: color }}
        />
        <input
          type="range"
          min={min}
          max={max}
          step={step}
          value={value}
          onChange={e => onChange(Number(e.target.value))}
          className="absolute inset-0 w-full opacity-0 cursor-pointer h-full"
        />
      </div>
      <input
        type="number"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={e => onChange(Number(e.target.value))}
        className="w-16 text-center rounded-md text-xs font-mono focus:outline-none"
        style={{
          background: '#0d1117',
          border: '1px solid #30363d',
          color: '#e6edf3',
          padding: '3px 6px',
        }}
      />
    </div>
  );
};

interface SelectProps {
  value: string;
  onChange: (v: string) => void;
  options: string[];
}
const Select: React.FC<SelectProps> = ({ value, onChange, options }) => (
  <select
    value={value}
    onChange={e => onChange(e.target.value)}
    className="rounded-lg text-xs font-mono focus:outline-none cursor-pointer"
    style={{
      background: '#161b22',
      border: '1px solid #30363d',
      color: '#e6edf3',
      padding: '5px 10px',
      minWidth: 130,
    }}
  >
    {options.map(o => (
      <option key={o} value={o}>
        {o}
      </option>
    ))}
  </select>
);

interface SettingRowProps {
  setting: SettingDefinition;
  value: boolean | number | string;
  onChange: (v: boolean | number | string) => void;
  color: string;
  isModified: boolean;
}
const SettingRow: React.FC<SettingRowProps> = ({
  setting,
  value,
  onChange,
  color,
  isModified,
}) => {
  const [hovered, setHovered] = useState(false);
  return (
    <div
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      className="flex items-center gap-3 rounded-xl px-4 py-3 transition-all duration-150"
      style={{
        background: hovered ? '#161b22' : 'transparent',
        borderLeft: `2px solid ${isModified ? color : 'transparent'}`,
        marginLeft: -2,
      }}
    >
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2">
          <span
            className="text-sm transition-colors"
            style={{
              color: isModified ? color : '#e6edf3',
              fontWeight: isModified ? 600 : 400,
            }}
          >
            {setting.label}
          </span>
          {isModified && (
            <span
              className="text-[9px] rounded px-1.5 py-0.5 font-bold tracking-wider"
              style={{
                background: color + '22',
                color,
                border: `1px solid ${color}44`,
              }}
            >
              MODIFIED
            </span>
          )}
        </div>
        <div
          className="text-[10px] mt-0.5 font-mono"
          style={{ color: '#484f58' }}
        >
          {setting.key}
        </div>
        {hovered && (
          <div
            className="text-[11px] mt-1.5 leading-relaxed"
            style={{ color: '#6e7681' }}
          >
            {setting.description}
          </div>
        )}
      </div>
      <div className="shrink-0">
        {setting.type === 'boolean' && (
          <Toggle
            value={Boolean(value)}
            onChange={onChange as (v: boolean) => void}
            color={color}
          />
        )}
        {setting.type === 'number' && (
          <Slider
            value={Number(value)}
            onChange={onChange as (v: number) => void}
            min={setting.min ?? 0}
            max={setting.max ?? 100}
            step={setting.step ?? 1}
            color={color}
          />
        )}
        {setting.type === 'select' && (
          <Select
            value={String(value)}
            onChange={onChange as (v: string) => void}
            options={setting.options ?? []}
          />
        )}
      </div>
    </div>
  );
};

// ============================================================
// MAIN APP
// ============================================================
const Home: React.FC = () => {
  const [activeCategory, setActiveCategory] = useState<string>('editor');
  const [values, setValues] = useState<SettingsValues>(getDefaults);
  const [modifiedKeys, setModifiedKeys] = useState<ModifiedKeys>(new Set());
  const [copied, setCopied] = useState(false);
  const [search, setSearch] = useState('');
  const [showOnlyModified, setShowOnlyModified] = useState(false);
  const [activeTab, setActiveTab] = useState<ActiveTab>('settings');
  const [savedSnapshots, setSavedSnapshots] = useState<
    Array<{ name: string; values: SettingsValues; modified: string[] }>
  >([]);
  const [snapshotName, setSnapshotName] = useState('');
  const [activeTagFilter, setActiveTagFilter] = useState<string | null>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const defaults = useMemo(getDefaults, []);

  // Aurora animated background
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d')!;
    let frame = 0;
    let raf: number;
    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resize();
    window.addEventListener('resize', resize);
    const blobs = [
      { x: 0.1, y: 0.25, r: 0.4, color: '#4FC1FF', phase: 0 },
      { x: 0.85, y: 0.15, r: 0.3, color: '#C586C0', phase: 2.1 },
      { x: 0.5, y: 0.85, r: 0.35, color: '#3178C6', phase: 4.2 },
      { x: 0.92, y: 0.75, r: 0.22, color: '#4EC9B0', phase: 1.1 },
      { x: 0.3, y: 0.7, r: 0.18, color: '#F7BA3E', phase: 3.3 },
    ];
    const draw = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      blobs.forEach(b => {
        const cx =
          canvas.width * (b.x + 0.05 * Math.sin(frame * 0.007 + b.phase));
        const cy =
          canvas.height * (b.y + 0.05 * Math.cos(frame * 0.005 + b.phase));
        const r = Math.min(canvas.width, canvas.height) * b.r;
        const grad = ctx.createRadialGradient(cx, cy, 0, cx, cy, r);
        grad.addColorStop(0, b.color + '14');
        grad.addColorStop(1, 'transparent');
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, canvas.width, canvas.height);
      });
      frame++;
      raf = requestAnimationFrame(draw);
    };
    draw();
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', resize);
    };
  }, []);

  const handleChange = useCallback(
    (key: string, val: boolean | number | string) => {
      setValues(prev => ({ ...prev, [key]: val }));
      const schema = SETTINGS_SCHEMA.flatMap(c => c.settings).find(
        s => s.key === key
      );
      setModifiedKeys(prev => {
        const next = new Set(prev);
        if (String(val) === String(schema?.default)) next.delete(key);
        else next.add(key);
        return next;
      });
    },
    []
  );

  const resetAll = useCallback(() => {
    setValues(getDefaults());
    setModifiedKeys(new Set());
  }, []);

  const copyJSON = useCallback(() => {
    navigator.clipboard.writeText(generateJSON(values, modifiedKeys));
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }, [values, modifiedKeys]);

  const applyPreset = useCallback(
    (preset: Preset) => {
      if (preset.id === 'vscode-default') {
        resetAll();
        return;
      }
      const newValues = { ...getDefaults(), ...preset.values };
      setValues(newValues as SettingsValues);
      const newModified = new Set<string>();
      Object.keys(preset.values).forEach(key => {
        const setting = SETTINGS_SCHEMA.flatMap(c => c.settings).find(
          s => s.key === key
        );
        if (setting && String(preset.values[key]) !== String(setting.default))
          newModified.add(key);
      });
      setModifiedKeys(newModified);
    },
    [resetAll]
  );

  const saveSnapshot = useCallback(() => {
    if (!snapshotName.trim()) return;
    setSavedSnapshots(prev => [
      ...prev,
      {
        name: snapshotName.trim(),
        values: { ...values },
        modified: [...modifiedKeys],
      },
    ]);
    setSnapshotName('');
  }, [snapshotName, values, modifiedKeys]);

  const loadSnapshot = useCallback(
    (snap: { values: SettingsValues; modified: string[] }) => {
      setValues(snap.values);
      setModifiedKeys(new Set(snap.modified));
    },
    []
  );

  // Search results
  const searchResults = useMemo((): SearchResult[] | null => {
    if (search.length < 2) return null;
    const q = search.toLowerCase();
    return SETTINGS_SCHEMA.flatMap(cat =>
      cat.settings
        .filter(
          s =>
            s.key.toLowerCase().includes(q) ||
            s.label.toLowerCase().includes(q) ||
            s.description.toLowerCase().includes(q) ||
            s.tags?.some(t => t.includes(q))
        )
        .map(s => ({
          ...s,
          catColor: cat.color,
          catLabel: cat.label,
          catId: cat.id,
        }))
    );
  }, [search]);

  const activeCat = SETTINGS_SCHEMA.find(c => c.id === activeCategory);

  // Tags for active category
  const availableTags = useMemo(() => {
    if (!activeCat) return [];
    const tags = new Set<string>();
    activeCat.settings.forEach(s => s.tags?.forEach(t => tags.add(t)));
    return [...tags];
  }, [activeCat]);

  // Filtered settings
  const displaySettings = useMemo(() => {
    let settings = activeCat?.settings ?? [];
    if (showOnlyModified)
      settings = settings.filter(s => modifiedKeys.has(s.key));
    if (activeTagFilter)
      settings = settings.filter(s => s.tags?.includes(activeTagFilter));
    return settings;
  }, [activeCat, showOnlyModified, activeTagFilter, modifiedKeys]);

  const diffs = useMemo(
    () => diffSummary(defaults, values),
    [defaults, values]
  );
  const json = useMemo(
    () => generateJSON(values, modifiedKeys),
    [values, modifiedKeys]
  );

  return (
    <div
      className="min-h-screen flex flex-col font-mono"
      style={{ background: '#0d1117', color: '#e6edf3' }}
    >
      {/* Canvas bg */}
      <canvas
        ref={canvasRef}
        className="fixed inset-0 pointer-events-none"
        style={{ zIndex: 0 }}
      />
      {/* Top bar */}
      <div
        className="fixed top-0 left-0 right-0 h-0.5"
        style={{
          background:
            'linear-gradient(90deg,#4FC1FF,#C586C0,#3178C6,#4EC9B0,#DCDCAA,#F14C4C,#38BDF8)',
          zIndex: 100,
        }}
      />

      <div className="relative flex flex-col flex-1" style={{ zIndex: 1 }}>
        {/* ── HEADER ── */}
        <header
          className="sticky top-0 flex items-center gap-3 px-5 py-3 border-b"
          style={{
            background: '#0d111799',
            backdropFilter: 'blur(16px)',
            borderColor: '#161b22',
            zIndex: 50,
          }}
        >
          {/* Brand */}
          <div className="flex items-center gap-2.5 mr-2">
            <div
              className="w-8 h-8 rounded-lg flex items-center justify-center text-base"
              style={{
                background: 'linear-gradient(135deg,#4FC1FF18,#C586C018)',
                border: '1px solid #4FC1FF33',
              }}
            >
              ⚙
            </div>
            <div>
              <div className="text-sm font-bold tracking-tight">
                VS<span style={{ color: '#4FC1FF' }}>Config</span>
              </div>
              <div
                className="text-[9px] tracking-widest uppercase"
                style={{ color: '#484f58' }}
              >
                settings.json
              </div>
            </div>
          </div>

          {/* Tabs */}
          <div
            className="flex items-center gap-1 p-1 rounded-xl"
            style={{ background: '#161b22', border: '1px solid #21262d' }}
          >
            {(['settings', 'json', 'diff', 'presets'] as ActiveTab[]).map(
              tab => (
                <button
                  key={tab}
                  onClick={() => setActiveTab(tab)}
                  className="px-3 py-1.5 rounded-lg text-xs capitalize transition-all font-medium"
                  style={{
                    background: activeTab === tab ? '#21262d' : 'transparent',
                    color: activeTab === tab ? '#e6edf3' : '#484f58',
                    boxShadow:
                      activeTab === tab ? '0 1px 3px #00000066' : 'none',
                  }}
                >
                  {tab === 'diff' ? `Diff (${diffs.length})` : tab}
                </button>
              )
            )}
          </div>

          {/* Search */}
          <div className="relative flex-1 max-w-sm">
            <span
              className="absolute left-3 top-1/2 -translate-y-1/2 text-sm"
              style={{ color: '#484f58' }}
            >
              ⌕
            </span>
            <input
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="Search settings, keys, tags..."
              className="w-full rounded-xl text-xs pl-8 pr-3 py-2 focus:outline-none transition-all"
              style={{
                background: '#161b22',
                border: `1px solid ${search ? '#4FC1FF44' : '#21262d'}`,
                color: '#e6edf3',
              }}
            />
            {search && (
              <button
                onClick={() => setSearch('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-xs"
                style={{ color: '#484f58' }}
              >
                ✕
              </button>
            )}
          </div>

          <div className="ml-auto flex items-center gap-2">
            {modifiedKeys.size > 0 && (
              <div
                className="text-xs rounded-lg px-2.5 py-1.5 font-medium"
                style={{
                  color: '#DCDCAA',
                  background: '#DCDCAA11',
                  border: '1px solid #DCDCAA33',
                }}
              >
                {modifiedKeys.size} modified
              </div>
            )}
            <button
              onClick={resetAll}
              className="text-xs rounded-lg px-3 py-1.5 transition-all"
              style={{
                background: '#21262d',
                border: '1px solid #30363d',
                color: '#8b949e',
              }}
            >
              ↺ Reset
            </button>
            <button
              onClick={copyJSON}
              className="text-xs rounded-lg px-4 py-1.5 font-bold transition-all"
              style={{
                background: copied ? '#238636' : '#4FC1FF',
                border: 'none',
                color: copied ? '#3fb950' : '#0d1117',
                boxShadow: copied ? '0 0 12px #23863666' : '0 0 16px #4FC1FF44',
              }}
            >
              {copied ? '✓ Copied!' : '⎘ Copy JSON'}
            </button>
          </div>
        </header>

        <div className="flex flex-1 overflow-hidden">
          {/* ── SIDEBAR ── */}
          <aside
            className="shrink-0 border-r overflow-y-auto py-4"
            style={{
              width: 210,
              borderColor: '#161b22',
              background: '#0d111766',
              backdropFilter: 'blur(8px)',
            }}
          >
            {SETTINGS_SCHEMA.map(cat => {
              const isActive =
                activeCategory === cat.id &&
                !search &&
                activeTab === 'settings';
              const modCount = cat.settings.filter(s =>
                modifiedKeys.has(s.key)
              ).length;
              return (
                <button
                  key={cat.id}
                  onClick={() => {
                    setActiveCategory(cat.id);
                    setSearch('');
                    setActiveTab('settings');
                    setActiveTagFilter(null);
                  }}
                  className="w-full flex items-center gap-2.5 px-4 py-2.5 text-left transition-all"
                  style={{
                    background: isActive ? cat.color + '10' : 'transparent',
                    borderRight: `2px solid ${isActive ? cat.color : 'transparent'}`,
                  }}
                >
                  <span
                    className="text-xs font-bold w-5 text-center"
                    style={{ color: isActive ? cat.color : '#484f58' }}
                  >
                    {cat.icon}
                  </span>
                  <span
                    className="text-xs flex-1"
                    style={{ color: isActive ? cat.color : '#8b949e' }}
                  >
                    {cat.label}
                  </span>
                  {modCount > 0 && (
                    <span
                      className="text-[9px] rounded-full px-1.5 py-0.5 font-bold"
                      style={{
                        background: cat.color + '22',
                        color: cat.color,
                        border: `1px solid ${cat.color}44`,
                      }}
                    >
                      {modCount}
                    </span>
                  )}
                </button>
              );
            })}

            {/* Modified filter */}
            <div
              className="mx-3 mt-4 pt-4 border-t"
              style={{ borderColor: '#21262d' }}
            >
              <button
                onClick={() => setShowOnlyModified(!showOnlyModified)}
                className="w-full flex items-center gap-2 px-2 py-2 rounded-lg transition-all"
                style={{
                  background: showOnlyModified ? '#DCDCAA11' : 'transparent',
                  border: `1px solid ${showOnlyModified ? '#DCDCAA33' : 'transparent'}`,
                }}
              >
                <Toggle
                  value={showOnlyModified}
                  onChange={setShowOnlyModified}
                  color="#DCDCAA"
                />
                <span className="text-[11px]" style={{ color: '#6e7681' }}>
                  Modified only
                </span>
              </button>
            </div>

            {/* Stats */}
            <div
              className="mx-3 mt-4 p-3 rounded-xl"
              style={{ background: '#161b22', border: '1px solid #21262d' }}
            >
              <div
                className="text-[9px] uppercase tracking-widest mb-2"
                style={{ color: '#484f58' }}
              >
                Session Stats
              </div>
              {[
                {
                  label: 'Total Settings',
                  value: SETTINGS_SCHEMA.flatMap(c => c.settings).length,
                },
                {
                  label: 'Modified',
                  value: modifiedKeys.size,
                  color: '#DCDCAA',
                },
                { label: 'Categories', value: SETTINGS_SCHEMA.length },
                {
                  label: 'Snapshots',
                  value: savedSnapshots.length,
                  color: '#4EC9B0',
                },
              ].map(s => (
                <div
                  key={s.label}
                  className="flex justify-between items-center py-0.5"
                >
                  <span className="text-[10px]" style={{ color: '#484f58' }}>
                    {s.label}
                  </span>
                  <span
                    className="text-[11px] font-bold"
                    style={{ color: s.color ?? '#e6edf3' }}
                  >
                    {s.value}
                  </span>
                </div>
              ))}
            </div>
            <div className="static bottom-4 left-5  mt-6 text-center">
              <Link
                to="/author"
                className="text-sm text-blue-400 hover:underline"
              >
                View Author Page
              </Link>
            </div>
          </aside>

          {/* ── MAIN CONTENT ── */}
          <main className="flex-1 overflow-y-auto">
            {/* Settings Tab */}
            {activeTab === 'settings' && (
              <div className="p-6">
                {searchResults ? (
                  /* Search Results */
                  <div>
                    <div
                      className="text-[10px] uppercase tracking-widest mb-4"
                      style={{ color: '#484f58' }}
                    >
                      {searchResults.length} results for "{search}"
                    </div>
                    {searchResults.length === 0 ? (
                      <div
                        className="text-center py-16"
                        style={{ color: '#484f58' }}
                      >
                        No settings found
                      </div>
                    ) : (
                      <div className="flex flex-col gap-0.5">
                        {searchResults.map(s => (
                          <div key={s.key}>
                            <div
                              className="text-[9px] uppercase tracking-widest px-4 pt-3 pb-1"
                              style={{ color: s.catColor, opacity: 0.7 }}
                            >
                              {s.catLabel}
                            </div>
                            <SettingRow
                              setting={s}
                              value={values[s.key]}
                              onChange={v => handleChange(s.key, v)}
                              color={s.catColor}
                              isModified={modifiedKeys.has(s.key)}
                            />
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                ) : (
                  /* Category View */
                  <div>
                    {/* Category header */}
                    <div className="flex items-center gap-4 mb-6">
                      <div
                        className="w-11 h-11 rounded-2xl flex items-center justify-center text-xl shrink-0"
                        style={{
                          background: activeCat?.color + '18',
                          border: `1px solid ${activeCat?.color}33`,
                          color: activeCat?.color,
                        }}
                      >
                        {activeCat?.icon}
                      </div>
                      <div className="flex-1">
                        <h2 className="text-xl font-bold m-0 tracking-tight">
                          {activeCat?.label}
                        </h2>
                        <div
                          className="text-xs mt-0.5"
                          style={{ color: '#484f58' }}
                        >
                          {activeCat?.settings.length} settings ·{' '}
                          <span style={{ color: activeCat?.color }}>
                            {
                              activeCat?.settings.filter(s =>
                                modifiedKeys.has(s.key)
                              ).length
                            }{' '}
                            modified
                          </span>
                        </div>
                      </div>
                      {activeCat?.settings.some(s =>
                        modifiedKeys.has(s.key)
                      ) && (
                        <button
                          onClick={() => {
                            activeCat?.settings.forEach(s => {
                              setValues(prev => ({
                                ...prev,
                                [s.key]: s.default,
                              }));
                              setModifiedKeys(prev => {
                                const n = new Set(prev);
                                n.delete(s.key);
                                return n;
                              });
                            });
                          }}
                          className="text-xs rounded-lg px-3 py-1.5 transition-all"
                          style={{
                            border: `1px solid ${activeCat?.color}44`,
                            color: activeCat?.color,
                            background: 'transparent',
                          }}
                        >
                          Reset {activeCat?.label}
                        </button>
                      )}
                    </div>

                    {/* Tag filters */}
                    {availableTags.length > 0 && (
                      <div className="flex flex-wrap gap-2 mb-5">
                        <button
                          onClick={() => setActiveTagFilter(null)}
                          className="text-[10px] rounded-full px-3 py-1 transition-all"
                          style={{
                            background: !activeTagFilter
                              ? activeCat?.color + '22'
                              : '#21262d',
                            color: !activeTagFilter
                              ? activeCat?.color
                              : '#484f58',
                            border: `1px solid ${!activeTagFilter ? activeCat?.color + '44' : '#30363d'}`,
                          }}
                        >
                          All
                        </button>
                        {availableTags.map(tag => (
                          <button
                            key={tag}
                            onClick={() =>
                              setActiveTagFilter(
                                activeTagFilter === tag ? null : tag
                              )
                            }
                            className="text-[10px] rounded-full px-3 py-1 capitalize transition-all"
                            style={{
                              background:
                                activeTagFilter === tag
                                  ? activeCat?.color + '22'
                                  : '#21262d',
                              color:
                                activeTagFilter === tag
                                  ? activeCat?.color
                                  : '#484f58',
                              border: `1px solid ${activeTagFilter === tag ? activeCat?.color + '44' : '#30363d'}`,
                            }}
                          >
                            {tag}
                          </button>
                        ))}
                      </div>
                    )}

                    {/* Settings */}
                    <div className="flex flex-col gap-0.5">
                      {displaySettings.length === 0 ? (
                        <div
                          className="text-center py-16 text-sm"
                          style={{ color: '#484f58' }}
                        >
                          No settings match your filters
                        </div>
                      ) : (
                        displaySettings.map(setting => (
                          <SettingRow
                            key={setting.key}
                            setting={setting}
                            value={values[setting.key]}
                            onChange={v => handleChange(setting.key, v)}
                            color={activeCat?.color ?? '#4FC1FF'}
                            isModified={modifiedKeys.has(setting.key)}
                          />
                        ))
                      )}
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* JSON Tab */}
            {activeTab === 'json' && (
              <div className="p-6 h-full">
                <div
                  className="rounded-2xl overflow-hidden h-full flex flex-col"
                  style={{ background: '#161b22', border: '1px solid #21262d' }}
                >
                  <div
                    className="flex items-center justify-between px-5 py-3 border-b"
                    style={{ borderColor: '#21262d' }}
                  >
                    <div className="flex items-center gap-3">
                      <div className="flex gap-1.5">
                        {['#ff5f57', '#febc2e', '#28c840'].map(c => (
                          <div
                            key={c}
                            className="w-3 h-3 rounded-full"
                            style={{ background: c }}
                          />
                        ))}
                      </div>
                      <span className="text-xs" style={{ color: '#484f58' }}>
                        settings.json · {modifiedKeys.size} changes
                      </span>
                    </div>
                    <div className="flex items-center gap-3">
                      <span
                        className="text-[10px]"
                        style={{ color: '#4EC9B0' }}
                      >
                        {modifiedKeys.size === 0
                          ? 'No changes'
                          : 'Ready to copy ↑'}
                      </span>
                      {/* Snapshot save */}
                      <div className="flex items-center gap-2">
                        <input
                          value={snapshotName}
                          onChange={e => setSnapshotName(e.target.value)}
                          placeholder="Snapshot name..."
                          className="text-xs rounded-lg px-2 py-1 focus:outline-none"
                          style={{
                            background: '#0d1117',
                            border: '1px solid #30363d',
                            color: '#e6edf3',
                            width: 130,
                          }}
                        />
                        <button
                          onClick={saveSnapshot}
                          className="text-xs rounded-lg px-3 py-1 transition-all"
                          style={{
                            background: '#4EC9B022',
                            border: '1px solid #4EC9B044',
                            color: '#4EC9B0',
                          }}
                        >
                          Save Snapshot
                        </button>
                      </div>
                    </div>
                  </div>
                  <pre
                    className="flex-1 p-5 text-xs leading-relaxed overflow-auto m-0"
                    style={{
                      color: '#8b949e',
                      fontFamily: "'Fira Code', monospace",
                      whiteSpace: 'pre-wrap',
                      wordBreak: 'break-word',
                    }}
                  >
                    {modifiedKeys.size === 0
                      ? '// No settings modified yet.\n// Make changes in the Settings tab to see your config here.'
                      : json}
                  </pre>
                </div>
              </div>
            )}

            {/* Diff Tab */}
            {activeTab === 'diff' && (
              <div className="p-6">
                <div className="mb-5">
                  <h2 className="text-lg font-bold tracking-tight">
                    Changes vs Defaults
                  </h2>
                  <p className="text-xs mt-1" style={{ color: '#484f58' }}>
                    {diffs.length} settings changed from their default values
                  </p>
                </div>
                {diffs.length === 0 ? (
                  <div
                    className="text-center py-20"
                    style={{ color: '#484f58' }}
                  >
                    <div className="text-4xl mb-3">✓</div>
                    <div className="text-sm">
                      All settings are at their defaults
                    </div>
                  </div>
                ) : (
                  <div className="flex flex-col gap-3">
                    {diffs.map(d => (
                      <div
                        key={d.key}
                        className="rounded-xl p-4"
                        style={{
                          background: '#161b22',
                          border: `1px solid ${d.catColor}22`,
                        }}
                      >
                        <div className="flex items-center gap-2 mb-2">
                          <div
                            className="w-2 h-2 rounded-full"
                            style={{ background: d.catColor }}
                          />
                          <span
                            className="text-sm font-semibold"
                            style={{ color: d.catColor }}
                          >
                            {d.label}
                          </span>
                          <span
                            className="text-[10px] ml-auto font-mono"
                            style={{ color: '#484f58' }}
                          >
                            {d.key}
                          </span>
                        </div>
                        <div className="flex items-center gap-3 text-xs font-mono">
                          <div
                            className="flex-1 rounded-lg px-3 py-2"
                            style={{
                              background: '#F14C4C11',
                              border: '1px solid #F14C4C22',
                              color: '#F14C4C',
                            }}
                          >
                            − {String(d.from)}
                          </div>
                          <span style={{ color: '#484f58' }}>→</span>
                          <div
                            className="flex-1 rounded-lg px-3 py-2"
                            style={{
                              background: '#4EC9B011',
                              border: '1px solid #4EC9B022',
                              color: '#4EC9B0',
                            }}
                          >
                            + {String(d.to)}
                          </div>
                          <button
                            onClick={() =>
                              handleChange(
                                d.key,
                                d.from as boolean | number | string
                              )
                            }
                            className="text-[10px] px-2 py-1 rounded-lg transition-all shrink-0"
                            style={{
                              background: '#21262d',
                              border: '1px solid #30363d',
                              color: '#8b949e',
                            }}
                          >
                            Revert
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* Presets Tab */}
            {activeTab === 'presets' && (
              <div className="p-6">
                <div className="mb-6">
                  <h2 className="text-lg font-bold tracking-tight">Presets</h2>
                  <p className="text-xs mt-1" style={{ color: '#484f58' }}>
                    Apply curated settings for common workflows
                  </p>
                </div>

                {/* Built-in presets */}
                <div className="grid grid-cols-2 gap-4 mb-8">
                  {PRESETS.map(preset => (
                    <div
                      key={preset.id}
                      className="rounded-2xl p-5 cursor-pointer transition-all group"
                      style={{
                        background: '#161b22',
                        border: '1px solid #21262d',
                      }}
                      onClick={() => applyPreset(preset)}
                    >
                      <div className="text-3xl mb-3">{preset.emoji}</div>
                      <div className="font-bold text-sm mb-1">
                        {preset.name}
                      </div>
                      <div
                        className="text-xs leading-relaxed mb-4"
                        style={{ color: '#6e7681' }}
                      >
                        {preset.description}
                      </div>
                      {preset.id !== 'vscode-default' && (
                        <div
                          className="text-[10px]"
                          style={{ color: '#484f58' }}
                        >
                          {Object.keys(preset.values).length} settings
                          configured
                        </div>
                      )}
                      <div
                        className="mt-3 text-xs font-medium transition-all"
                        style={{ color: '#4FC1FF' }}
                      >
                        Apply preset →
                      </div>
                    </div>
                  ))}
                </div>

                {/* Saved Snapshots */}
                <div>
                  <h3
                    className="text-sm font-bold mb-3 tracking-tight"
                    style={{ color: '#8b949e' }}
                  >
                    Saved Snapshots
                  </h3>
                  {savedSnapshots.length === 0 ? (
                    <div
                      className="rounded-2xl p-8 text-center"
                      style={{
                        background: '#161b22',
                        border: '1px dashed #21262d',
                      }}
                    >
                      <div className="text-2xl mb-2">📸</div>
                      <div className="text-sm" style={{ color: '#484f58' }}>
                        No snapshots yet
                      </div>
                      <div
                        className="text-xs mt-1"
                        style={{ color: '#30363d' }}
                      >
                        Save your current config from the JSON tab
                      </div>
                    </div>
                  ) : (
                    <div className="flex flex-col gap-3">
                      {savedSnapshots.map((snap, i) => (
                        <div
                          key={i}
                          className="flex items-center gap-4 rounded-xl px-4 py-3"
                          style={{
                            background: '#161b22',
                            border: '1px solid #21262d',
                          }}
                        >
                          <div className="flex-1">
                            <div className="text-sm font-medium">
                              {snap.name}
                            </div>
                            <div
                              className="text-[10px] mt-0.5"
                              style={{ color: '#484f58' }}
                            >
                              {snap.modified.length} modified settings
                            </div>
                          </div>
                          <button
                            onClick={() => loadSnapshot(snap)}
                            className="text-xs rounded-lg px-3 py-1.5 transition-all"
                            style={{
                              background: '#4EC9B022',
                              border: '1px solid #4EC9B044',
                              color: '#4EC9B0',
                            }}
                          >
                            Load
                          </button>
                          <button
                            onClick={() =>
                              setSavedSnapshots(prev =>
                                prev.filter((_, j) => j !== i)
                              )
                            }
                            className="text-xs rounded-lg px-2.5 py-1.5 transition-all"
                            style={{
                              background: '#F14C4C11',
                              border: '1px solid #F14C4C22',
                              color: '#F14C4C',
                            }}
                          >
                            ✕
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}
          </main>
        </div>

        {/* ── STATUS BAR ── */}
        <div
          className="flex items-center px-4 gap-5 border-t shrink-0"
          style={{
            height: 26,
            background: '#0d1117cc',
            backdropFilter: 'blur(8px)',
            borderColor: '#161b22',
          }}
        >
          {SETTINGS_SCHEMA.map(cat => {
            const n = cat.settings.filter(s => modifiedKeys.has(s.key)).length;
            if (!n) return null;
            return (
              <div key={cat.id} className="flex items-center gap-1.5">
                <div
                  className="w-1.5 h-1.5 rounded-full"
                  style={{
                    background: cat.color,
                    boxShadow: `0 0 4px ${cat.color}`,
                  }}
                />
                <span
                  className="text-[10px] font-mono"
                  style={{ color: '#484f58' }}
                >
                  {cat.label}: <span style={{ color: cat.color }}>{n}</span>
                </span>
              </div>
            );
          })}
          <div
            className="ml-auto text-[10px] font-mono"
            style={{ color: '#21262d' }}
          >
            VSConfig v2.0 · TypeScript
          </div>
        </div>
      </div>

      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Fira+Code:wght@400;500;600;700&display=swap');
        * { box-sizing: border-box; }
        ::-webkit-scrollbar { width: 5px; height: 5px; }
        ::-webkit-scrollbar-track { background: transparent; }
        ::-webkit-scrollbar-thumb { background: #21262d; border-radius: 3px; }
        ::-webkit-scrollbar-thumb:hover { background: #30363d; }
        input[type=range] { -webkit-appearance: none; appearance: none; }
        select { -webkit-appearance: none; }
        button { cursor: pointer; }
      `}</style>
    </div>
  );
};

export default Home;
