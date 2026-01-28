import { Component, OnInit } from '@angular/core';
import { WordsmithService, ShlokaResponse } from './wordsmith.service';

@Component({
    selector: 'app-shloka-page',
    templateUrl: './shloka-page.component.html',
    styleUrls: ['./shloka-page.component.css']
})
export class ShlokaPageComponent implements OnInit {
    numberInput = '';
    loading = false;
    error = '';
    shloka?: ShlokaResponse | null = null;
    shlokaList: ShlokaResponse[] = [];

    constructor(private ws: WordsmithService) { }

    ngOnInit(): void {
        this.listAll();
    }

    fetch() {
        this.error = '';
        this.shloka = null;
        const id = this.numberInput.trim();
        if (!id) return;
        this.loading = true;
        this.ws.getShloka(id).subscribe({
            next: s => { this.shloka = s; this.loading = false; },
            error: e => { this.error = e?.error?.error || 'Failed to fetch'; this.loading = false; }
        });
    }

    listAll() {
        this.error = '';
        this.loading = true;
        this.ws.getAllShlokas().subscribe({
            next: arr => { this.shlokaList = arr; this.loading = false; },
            error: e => { this.error = 'Failed to load list'; this.loading = false; }
        });
    }

    select(id: string) {
        this.numberInput = id;
        this.fetch();
    }
}
