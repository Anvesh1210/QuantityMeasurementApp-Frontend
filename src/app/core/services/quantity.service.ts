import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable, delay, of } from 'rxjs';
import { USE_MOCK_API } from '../config/api-mode';
import { QuantityInputDTO, QuantityMeasurementDTO } from '../models/quantity.models';

@Injectable({ providedIn: 'root' })
export class QuantityService {
  private readonly API = '/api/v1/quantities';

  constructor(private readonly http: HttpClient) {}

  compare(input: QuantityInputDTO): Observable<QuantityMeasurementDTO> {
    if (USE_MOCK_API) {
      return of(this.mockResult('Compare', input)).pipe(delay(450));
    }
    return this.http.post<QuantityMeasurementDTO>(`${this.API}/compare`, input);
  }

  convert(input: QuantityInputDTO): Observable<QuantityMeasurementDTO> {
    if (USE_MOCK_API) {
      return of(this.mockResult('Convert', input)).pipe(delay(450));
    }
    return this.http.post<QuantityMeasurementDTO>(`${this.API}/convert`, input);
  }

  add(input: QuantityInputDTO): Observable<QuantityMeasurementDTO> {
    if (USE_MOCK_API) {
      return of(this.mockResult('Add', input)).pipe(delay(450));
    }
    return this.http.post<QuantityMeasurementDTO>(`${this.API}/add`, input);
  }

  subtract(input: QuantityInputDTO): Observable<QuantityMeasurementDTO> {
    if (USE_MOCK_API) {
      return of(this.mockResult('Subtract', input)).pipe(delay(450));
    }
    return this.http.post<QuantityMeasurementDTO>(`${this.API}/subtract`, input);
  }

  divide(input: QuantityInputDTO): Observable<QuantityMeasurementDTO> {
    if (USE_MOCK_API) {
      return of(this.mockResult('Divide', input)).pipe(delay(450));
    }
    return this.http.post<QuantityMeasurementDTO>(`${this.API}/divide`, input);
  }

  private mockResult(op: string, input: QuantityInputDTO): QuantityMeasurementDTO {
    const { thisQuantityDTO, thatQuantityDTO, targetQuantityDTO } = input;
    let line = `[Mock ${op}] ${thisQuantityDTO.value} ${thisQuantityDTO.unit}`;
    if (thatQuantityDTO) {
      line += ` and ${thatQuantityDTO.value} ${thatQuantityDTO.unit}`;
    }
    if (targetQuantityDTO?.unit) {
      line += ` to ${targetQuantityDTO.unit}`;
    }
    return {
      resultString: `${line} (UI-only mock - no backend)`,
      isError: false,
    };
  }
}
