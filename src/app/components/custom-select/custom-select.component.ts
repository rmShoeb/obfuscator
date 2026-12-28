import {
    Component,
    ElementRef,
    HostListener,
    computed,
    inject,
    input,
    output,
    signal
} from '@angular/core';
import { CommonModule } from '@angular/common';

export interface SelectOption {
    value: string;
    label: string;
    description?: string;
    disabled?: boolean;
}

@Component({
    selector: 'app-custom-select',
    standalone: true,
    imports: [CommonModule],
    templateUrl: './custom-select.component.html',
    styleUrl: './custom-select.component.css'
})
export class CustomSelectComponent {
    private elementRef = inject(ElementRef<HTMLElement>);

    readonly options = input.required<SelectOption[]>();
    readonly value = input.required<string>();
    readonly placeholder = input<string>('Select an option');
    readonly minWidth = input<string>('175px');
    readonly ariaLabel = input<string>('Select option');

    readonly valueChange = output<string>();

    readonly isOpen = signal<boolean>(false);
    readonly activeIndex = signal<number>(-1);

    readonly selectedOption = computed(() =>
        this.options().find(opt => opt.value === this.value()) ?? null
    );

    @HostListener('document:click', ['$event'])
    onDocumentClick(event: MouseEvent): void {
        if (this.isOpen() && !this.elementRef.nativeElement.contains(event.target as Node)) {
            this.close();
        }
    }

    toggle(): void {
        if (this.isOpen()) {
            this.close();
        } else {
            this.open();
        }
    }

    open(): void {
        this.isOpen.set(true);
        const currentIdx = this.options().findIndex(opt => opt.value === this.value() && !opt.disabled);
        this.activeIndex.set(currentIdx >= 0 ? currentIdx : this.findNextEnabledIndex(-1, 1));
    }

    close(): void {
        this.isOpen.set(false);
        this.activeIndex.set(-1);
    }

    selectOption(option: SelectOption): void {
        if (option.disabled) return;
        this.valueChange.emit(option.value);
        this.close();
    }

    onKeyDown(event: KeyboardEvent): void {
        const opts = this.options();
        if (opts.length === 0) return;

        switch (event.key) {
            case 'ArrowDown':
                event.preventDefault();
                if (!this.isOpen()) {
                    this.open();
                } else {
                    this.activeIndex.set(this.findNextEnabledIndex(this.activeIndex(), 1));
                }
                break;
            case 'ArrowUp':
                event.preventDefault();
                if (!this.isOpen()) {
                    this.open();
                } else {
                    this.activeIndex.set(this.findNextEnabledIndex(this.activeIndex(), -1));
                }
                break;
            case 'Enter':
            case ' ':
                event.preventDefault();
                if (!this.isOpen()) {
                    this.open();
                } else {
                    const idx = this.activeIndex();
                    if (idx >= 0 && opts[idx] && !opts[idx].disabled) {
                        this.selectOption(opts[idx]);
                    }
                }
                break;
            case 'Escape':
                if (this.isOpen()) {
                    event.preventDefault();
                    this.close();
                }
                break;
            case 'Tab':
                this.close();
                break;
        }
    }

    private findNextEnabledIndex(start: number, step: 1 | -1): number {
        const opts = this.options();
        const len = opts.length;
        if (len === 0) return -1;

        let idx = start;
        for (let i = 0; i < len; i++) {
            idx = (idx + step + len) % len;
            if (!opts[idx].disabled) {
                return idx;
            }
        }
        return -1;
    }
}
