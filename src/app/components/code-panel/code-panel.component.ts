import { Component, input, computed, signal, model } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

interface HighlightJsApi {
    highlight(code: string, options: { language: string; ignoreIllegals?: boolean }): { value: string };
    getLanguage(languageName: string): unknown;
}

declare global {
    interface Window {
        hljs?: HighlightJsApi;
    }
}

@Component({
    selector: 'app-code-panel',
    standalone: true,
    templateUrl: './code-panel.component.html',
    styleUrl: './code-panel.component.css',
    imports: [
        CommonModule,
        FormsModule
    ]
})
export class CodePanelComponent {
    code = model<string>('');
    readonly title = input<string>('');
    readonly placeholder = input<string>('');
    readonly language = input<string>('');
    readonly copied = signal<boolean>(false);

    readonly charCount = computed(() => (this.code() ? this.code().length : 0));

    readonly highlightedCode = computed<string>(() => {
        const raw = this.code();
        if (!raw) return '';

        const lang = this.language().trim().toLowerCase();
        const hljs = typeof window !== 'undefined' ? window.hljs : undefined;

        let html: string;
        if (hljs && lang && hljs.getLanguage(lang)) {
            html = hljs.highlight(raw, { language: lang, ignoreIllegals: true }).value;
        } else {
            html = this.escapeHtml(raw);
        }

        // Preserve trailing newline height so <pre> and <textarea> stay aligned
        return raw.endsWith('\n') ? `${html} ` : html;
    });

    syncScroll(textarea: HTMLTextAreaElement, pre: HTMLPreElement): void {
        pre.scrollTop = textarea.scrollTop;
        pre.scrollLeft = textarea.scrollLeft;
    }

    copyCode(): void {
        if (this.code()) {
            navigator.clipboard.writeText(this.code()).then(() => {
                this.copied.set(true);
                setTimeout(() => this.copied.set(false), 2000);
            });
        }
    }

    clearCode(): void {
        this.code.set('');
    }

    private escapeHtml(text: string): string {
        return text
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;');
    }
}
