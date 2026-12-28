import {
    EngineMappingViewConfig,
    ExportedMappingPackage,
    IObfuscatorEngine,
    ImportResult,
    ObfuscationOptions
} from './obfuscator.interface';

export type SqlDialect = 'ansi' | 'mysql' | 'postgres' | 'tsql' | 'oracle' | 'sqlite';

export interface SqlDialectInfo {
    id: SqlDialect;
    name: string;
    description: string;
    quoteChar: string;
}

export interface SqlObfuscationOptions extends ObfuscationOptions {
    dialect: SqlDialect;
    maskLiterals: boolean;
    maskIdentifiers: boolean;
    stripComments: boolean;
}

export interface SqlImportResult extends ImportResult {
    dialect?: SqlDialect;
}

export interface SqlExportedMappingPackage extends ExportedMappingPackage {
    dialect: SqlDialect;
}

export interface ISqlObfuscatorEngine extends IObfuscatorEngine<SqlObfuscationOptions, SqlImportResult> {
    setDialect(dialect: SqlDialect): void;
}

export const DEFAULT_SQL_DIALECT: SqlDialect = 'ansi';

export const SUPPORTED_SQL_DIALECTS: SqlDialectInfo[] = [
    { id: 'ansi', name: 'ANSI SQL (Default)', description: 'Standard ANSI SQL syntax ("ident" and \'literal\')', quoteChar: '"' },
    { id: 'mysql', name: 'MySQL / MariaDB', description: 'Backticks `tbl`, hash comments #, backslash escapes', quoteChar: '`' },
    { id: 'postgres', name: 'PostgreSQL', description: 'Double quotes "tbl", dollar-quotes $$lit$$, E\'escape\' strings', quoteChar: '"' },
    { id: 'tsql', name: 'SQL Server (T-SQL)', description: 'Brackets [tbl], N\'unicode\' strings, TOP / APPLY', quoteChar: '[' },
    { id: 'oracle', name: 'Oracle PL/SQL', description: 'Double quotes "tbl", Q\'string\' syntax, ROWNUM', quoteChar: '"' },
    { id: 'sqlite', name: 'SQLite', description: 'Double quotes "tbl", backticks `tbl`, brackets [tbl]', quoteChar: '"' }
];

export const DEFAULT_SQL_OPTIONS: SqlObfuscationOptions = {
    dialect: DEFAULT_SQL_DIALECT,
    maskLiterals: true,
    maskIdentifiers: true,
    stripComments: true
};

export const SQL_MAPPING_VIEW: EngineMappingViewConfig = {
    searchPlaceholder: 'Search original token or placeholder...',
    filters: [
        { id: 'all', label: 'All', tone: 'cyan', match: () => true },
        { id: 'database', label: 'Databases', tone: 'indigo', match: m => m.subCategory === 'database' },
        { id: 'table', label: 'Tables', tone: 'cyan', match: m => m.subCategory === 'table' },
        { id: 'column', label: 'Columns', tone: 'emerald', match: m => m.subCategory === 'column' },
        { id: 'string_literal', label: 'Strings', tone: 'amber', match: m => m.category === 'string_literal' },
        {
            id: 'generic',
            label: 'Other',
            tone: 'slate',
            match: m => m.category === 'identifier' && (!m.subCategory || m.subCategory === 'generic')
        }
    ],
    columns: [
        {
            key: 'category',
            header: 'Category',
            type: 'badge',
            width: '120px',
            getBadge: item => {
                if (item.subCategory === 'database') return { label: 'Database', tone: 'indigo' };
                if (item.subCategory === 'table') return { label: 'Table', tone: 'cyan' };
                if (item.subCategory === 'column') return { label: 'Column', tone: 'emerald' };
                if (item.category === 'string_literal') return { label: 'String', tone: 'amber' };
                return { label: 'Identifier', tone: 'slate' };
            }
        },
        { key: 'original', header: 'Original Token', type: 'original' },
        { key: 'arrow', header: '', type: 'arrow', align: 'center', width: '34px' },
        { key: 'obfuscated', header: 'Obfuscated Placeholder', type: 'obfuscated' },
        { key: 'count', header: 'Count', type: 'count', align: 'right', width: '78px' }
    ]
};
