import { LanguageOption, ObfuscatorType } from './obfuscator.interface';
import {
    DEFAULT_SQL_DIALECT,
    DEFAULT_SQL_OPTIONS,
    SQL_MAPPING_VIEW,
    SUPPORTED_SQL_DIALECTS
} from './sql-obfuscator.model';

export const SUPPORTED_LANGUAGES: LanguageOption[] = [
    {
        id: ObfuscatorType.SQL,
        label: 'SQL Obfuscator',
        disabled: false,
        selects: [
            {
                key: 'dialect',
                label: 'Dialect',
                defaultValue: DEFAULT_SQL_DIALECT,
                minWidth: '195px',
                options: SUPPORTED_SQL_DIALECTS.map(d => ({
                    value: d.id,
                    label: d.name,
                    description: d.description
                }))
            }
        ],
        toggles: [
            {
                key: 'maskLiterals',
                id: 'toggleLiterals',
                label: 'Literals',
                title: 'Mask string literals with STR_x',
                defaultValue: DEFAULT_SQL_OPTIONS.maskLiterals
            },
            {
                key: 'maskIdentifiers',
                id: 'toggleIdentifiers',
                label: 'Identifiers',
                title: 'Mask database, table, and column names',
                defaultValue: DEFAULT_SQL_OPTIONS.maskIdentifiers
            },
            {
                key: 'stripComments',
                id: 'toggleComments',
                label: 'Strip Comments',
                title: 'Remove inline and block comments from output',
                defaultValue: DEFAULT_SQL_OPTIONS.stripComments
            }
        ],
        mappingView: SQL_MAPPING_VIEW
    },
    {
        id: ObfuscatorType.JSON,
        label: 'JSON Obfuscator (Coming Soon)',
        disabled: true
    }
];
