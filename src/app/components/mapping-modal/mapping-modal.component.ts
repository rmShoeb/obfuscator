import { Component, computed, input, output, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import {
    EngineMappingViewConfig,
    LanguageOption,
    MappingBadgeConfig,
    MappingBadgeTone,
    MappingColumnConfig,
    MappingFilterConfig,
    ObfuscatorType,
    TokenMapping
} from '../../models/obfuscator.interface';
import { SUPPORTED_LANGUAGES } from '../../models/language-config';

interface FilterOption {
    id: string;
    label: string;
    tone: MappingBadgeTone;
    count: number;
}

export interface MappingModalStatus {
    type: 'success' | 'error';
    message: string;
}

const DEFAULT_MAPPING_VIEW: EngineMappingViewConfig = {
    searchPlaceholder: 'Search original token or placeholder...',
    filters: [
        { id: 'all', label: 'All', tone: 'cyan', match: () => true }
    ],
    columns: [
        { key: 'original', header: 'Original Token', type: 'original' },
        { key: 'arrow', header: '', type: 'arrow', align: 'center', width: '34px' },
        { key: 'obfuscated', header: 'Obfuscated Placeholder', type: 'obfuscated' },
        { key: 'count', header: 'Count', type: 'count', align: 'right', width: '78px' }
    ]
};

@Component({
    selector: 'app-mapping-modal',
    standalone: true,
    imports: [
        CommonModule,
        FormsModule
    ],
    templateUrl: './mapping-modal.component.html',
    styleUrl: './mapping-modal.component.css',
})
export class MappingModalComponent {
    readonly mappings = input<TokenMapping[]>([]);
    readonly engine = input.required<ObfuscatorType>();
    readonly engines = input<LanguageOption[]>(SUPPORTED_LANGUAGES);

    readonly exportMappings = output<void>();
    readonly importMappings = output<string>();
    readonly clearMappings = output<void>();

    readonly isModalOpen = signal<boolean>(false);
    readonly searchQuery = signal<string>('');
    readonly selectedFilter = signal<string>('all');
    readonly statusBanner = signal<MappingModalStatus | null>(null);

    readonly mappingView = computed<EngineMappingViewConfig>(() => {
        const config = this.engines().find(e => e.id === this.engine());
        return config?.mappingView ?? DEFAULT_MAPPING_VIEW;
    });

    readonly filterConfigs = computed<MappingFilterConfig[]>(() =>
        this.mappingView().filters
    );

    readonly columnConfigs = computed<MappingColumnConfig[]>(() =>
        this.mappingView().columns
    );

    readonly activeFilterId = computed<string>(() => {
        const filters = this.filterConfigs();
        const current = this.selectedFilter();
        return filters.some(f => f.id === current) ? current : (filters[0]?.id ?? 'all');
    });

    readonly filterOptions = computed<FilterOption[]>(() => {
        const list = this.mappings();
        return this.filterConfigs().map(filter => ({
            id: filter.id,
            label: filter.label,
            tone: filter.tone ?? 'cyan',
            count: list.filter(item => filter.match(item)).length
        }));
    });

    readonly filteredMappings = computed(() => {
        let list = this.mappings();
        const filters = this.filterConfigs();
        const activeFilter = filters.find(f => f.id === this.activeFilterId());

        if (activeFilter) {
            list = list.filter(item => activeFilter.match(item));
        }

        const query = this.searchQuery().trim().toLowerCase();
        if (query) {
            const getSearchFields = this.mappingView().searchFields ?? ((m: TokenMapping) => [m.original, m.obfuscated]);
            list = list.filter(item =>
                getSearchFields(item).some(field => field.toLowerCase().includes(query))
            );
        }

        return list;
    });

    openModal(): void {
        this.statusBanner.set(null);
        this.isModalOpen.set(true);
    }

    closeModal(): void {
        this.isModalOpen.set(false);
    }

    setStatus(type: 'success' | 'error', message: string): void {
        this.statusBanner.set({ type, message });
    }

    clearSearch(): void {
        this.searchQuery.set('');
    }

    dismissStatus(): void {
        this.statusBanner.set(null);
    }

    trackMapping(item: TokenMapping): string {
        const custom = this.mappingView().getTrackKey;
        return custom ? custom(item) : `${item.category}::${item.original}::${item.obfuscated}`;
    }

    getColumnAlignClass(col: MappingColumnConfig): string {
        return `align-${col.align ?? 'left'}`;
    }

    getCellText(col: MappingColumnConfig, item: TokenMapping): string | number {
        return col.getValue ? col.getValue(item) : '';
    }

    getBadge(col: MappingColumnConfig, item: TokenMapping): MappingBadgeConfig | null {
        return col.getBadge ? col.getBadge(item) : null;
    }

    onExportJson(): void {
        this.exportMappings.emit();
    }

    onImportFile(event: Event): void {
        const inputEl = event.target as HTMLInputElement;
        if (!inputEl.files || inputEl.files.length === 0) return;

        const file = inputEl.files[0];
        const reader = new FileReader();

        reader.onload = (e) => {
            const content = e.target?.result as string;
            this.importMappings.emit(content);
            inputEl.value = '';
        };

        reader.onerror = () => {
            this.setStatus('error', 'Could not read the selected file.');
            inputEl.value = '';
        };

        reader.readAsText(file);
    }

    deleteMappings(): void {
        this.clearMappings.emit();
        this.statusBanner.set(null);
    }
}
