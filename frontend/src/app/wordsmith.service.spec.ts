import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { WordsmithService, WordInfoResponse, GenerateResponse } from './wordsmith.service';

describe('WordsmithService', () => {
    let service: WordsmithService;
    let httpMock: HttpTestingController;

    beforeEach(() => {
        TestBed.configureTestingModule({
            imports: [HttpClientTestingModule],
            providers: [WordsmithService]
        });
        service = TestBed.inject(WordsmithService);
        httpMock = TestBed.inject(HttpTestingController);
    });

    afterEach(() => {
        httpMock.verify();
    });

    it('should fetch word info', () => {
        const mockResponse: WordInfoResponse = {
            word: 'test', meanings: ['meaning'], antonyms: ['antonym'], origin: 'origin', raw: {}
        };
        service.wordInfo('test').subscribe(res => {
            expect(res).toEqual(mockResponse);
        });
        const req = httpMock.expectOne('http://localhost:5000/api/word-info');
        expect(req.request.method).toBe('POST');
        req.flush(mockResponse);
    });

    it('should generate creative content', () => {
        const mockResponse: GenerateResponse = { generated: 'poem', model: 'fallback' };
        service.generate('test', 'poem').subscribe(res => {
            expect(res).toEqual(mockResponse);
        });
        const req = httpMock.expectOne('http://localhost:5000/api/generate');
        expect(req.request.method).toBe('POST');
        req.flush(mockResponse);
    });
});
