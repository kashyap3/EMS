import { Injectable } from '@nestjs/common';
import { Parser } from 'json2csv';
@Injectable()
export class ReportService {
  toCsv(rows: any[]) {
    const parser = new Parser();
    return parser.parse(rows);
  }
}
