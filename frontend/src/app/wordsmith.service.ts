import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';

import { Observable } from 'rxjs';


export interface Phonetic {
  text: string;
  audio: string;
}

export interface WordInfoResponse {
  word: string;
  meanings: string[];
  antonyms: string[];
  origin: string | null;
  phonetics: Phonetic[];
  raw?: any;
}

export interface GenerateResponse {
  generated: string;
  model: string;
}

export interface ShlokaResponse {
  number: string;
  shloka: string;
  explanation_en: string;
  explanation_te: string;
}

@Injectable({ providedIn: 'root' })
export class WordsmithService {
  private base = 'http://localhost:55300/api';
  constructor(private http: HttpClient) { }

  wordInfo(word: string): Observable<WordInfoResponse> {
    return this.http.post<WordInfoResponse>(`${this.base}/word-info`, { word });
  }

  generate(word: string, type: string): Observable<GenerateResponse> {
    return this.http.post<GenerateResponse>(`${this.base}/generate`, { word, type });
  }

  getShloka(id: string): Observable<ShlokaResponse> {
    return this.http.get<ShlokaResponse>(`${this.base}/shloka/${encodeURIComponent(id)}`);
  }

  getAllShlokas(): Observable<ShlokaResponse[]> {
    return this.http.get<ShlokaResponse[]>(`${this.base}/shlokas`);
  }
}
