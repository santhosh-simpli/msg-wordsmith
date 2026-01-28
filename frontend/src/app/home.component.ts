import { Component } from '@angular/core';
import { WordsmithService, WordInfoResponse, GenerateResponse } from './wordsmith.service';
import { Observable, of, Subject } from 'rxjs';
import { catchError, finalize, switchMap, tap } from 'rxjs/operators';

@Component({
    selector: 'app-home',
    templateUrl: './home.component.html',
    styleUrls: ['./home.component.css']
})
export class HomeComponent {
    word = '';
    loading = false;
    error = '';

    wordInfo$?: Observable<WordInfoResponse | null>;
    generate$?: Observable<GenerateResponse | null>;

    private wordInfoTrigger = new Subject<string>();
    private generateTrigger = new Subject<{ word: string; type: string }>();

    constructor(private ws: WordsmithService) {
        this.wordInfo$ = this.wordInfoTrigger.pipe(
            tap(() => { this.loading = true; this.error = ''; }),
            switchMap(word => this.ws.wordInfo(word).pipe(
                catchError(err => { this.error = err?.error?.error || 'Failed'; return of(null); }),
                finalize(() => { this.loading = false; })
            ))
        );

        this.generate$ = this.generateTrigger.pipe(
            tap(() => { this.loading = true; this.error = ''; }),
            switchMap(({ word, type }) => this.ws.generate(word, type).pipe(
                catchError(err => { this.error = err?.error?.error || 'Failed'; return of(null); }),
                finalize(() => { this.loading = false; })
            ))
        );
    }

    getInfo() {
        if (!this.word.trim()) return;
        this.wordInfoTrigger.next(this.word.trim());
    }

    generate(type: string) {
        if (!this.word.trim()) return;
        this.generateTrigger.next({ word: this.word.trim(), type });
    }

}
