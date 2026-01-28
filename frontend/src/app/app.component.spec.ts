import { ComponentFixture, TestBed } from '@angular/core/testing';
import { AppComponent } from './app.component';
import { WordsmithService } from './wordsmith.service';
import { FormsModule } from '@angular/forms';
import { of, throwError } from 'rxjs';

class MockWordsmithService {
    wordInfo(word: string) { return of({ word, meanings: ['meaning'], antonyms: ['antonym'], origin: 'origin' }); }
    generate(word: string, type: string) { return of({ generated: 'poem', model: 'fallback' }); }
}

describe('AppComponent', () => {
    let fixture: ComponentFixture<AppComponent>;
    let component: AppComponent;

    beforeEach(async () => {
        await TestBed.configureTestingModule({
            declarations: [AppComponent],
            imports: [FormsModule],
            providers: [{ provide: WordsmithService, useClass: MockWordsmithService }]
        }).compileComponents();
        fixture = TestBed.createComponent(AppComponent);
        component = fixture.componentInstance;
        fixture.detectChanges();
    });

    it('should create the app', () => {
        expect(component).toBeTruthy();
    });

    it('should trigger word info observable', (done) => {
        component.word = 'test';
        component.getInfo();
        component.wordInfo$?.subscribe(res => {
            expect(res?.word).toBe('test');
            done();
        });
    });

    it('should trigger generate observable', (done) => {
        component.word = 'test';
        component.generate('poem');
        component.generate$?.subscribe(res => {
            expect(res?.generated).toBe('poem');
            done();
        });
    });
});
