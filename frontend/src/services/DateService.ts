/**
 * OpenFinances
 * Copyright (C) 2026 Amir Czwink (amir130@hotmail.de)
 * 
 * This program is free software: you can redistribute it and/or modify
 * it under the terms of the GNU Affero General Public License as published by
 * the Free Software Foundation, either version 3 of the License, or
 * (at your option) any later version.
 * 
 * This program is distributed in the hope that it will be useful,
 * but WITHOUT ANY WARRANTY; without even the implied warranty of
 * MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE.  See the
 * GNU Affero General Public License for more details.
 * 
 * You should have received a copy of the GNU Affero General Public License
 * along with this program.  If not, see <http://www.gnu.org/licenses/>.
 * */
import { Injectable } from "@aczwink/acfrontend";
import { APIService } from "./APIService";

export interface YearMonth
{
    year: number;
    month: number;
}

@Injectable
export class DateService
{
    constructor(private apiService: APIService)
    {
    }

    //Public methods
    public ConstructDateFromDateWithDay(date: Date, day: number)
    {
        return this.ConstructDate(date.getFullYear(), date.getMonth() + 1, day);
    }

    public ConstructDateInMonth(year: number, month: number, day: number)
    {
        return this.ConstructDate(year, month, day);
    }

    public DateToAPIFormat(date: Date)
    {
        const iso = date.toISOString();
        console.log(date.toISOString());
        return iso.split("T")[0]!;
    }

    /**
     * The month that has not been closed yet.
     * E.g., the current billing period for credit cards.
     */
    public async RequestCurrentMonth()
    {
        const current = await this.RequestNewestYearMonth();
        current.month++;
        if(current.month === 13)
        {
            current.month = 1;
            current.year++;
        }

        return current;
    }

    public async RequestLastDayOfYear(year: number)
    {
        const newest = await this.RequestNewestDate();
        if(newest.getFullYear() === year)
            return newest;
        return new Date(year, 11, 31);
    }

    public async RequestLastMonths(count: number)
    {
        const newest = await this.RequestNewestYearMonth();
        const result: YearMonth[] = [];

        while(count--)
        {
            result.push({...newest});

            if(newest.month === 1)
            {
                newest.year--;
                newest.month = 12;
            }
            else
                newest.month--;
        }

        return result;
    }

    public async RequestNewestDate()
    {
        const { year, month } = await this.RequestNewestYearMonth();

        const response = await this.apiService.years._any_.month._any_.transactions.get(year, month, {});
        const day = response.data.Values().Map(x => Math.max(new Date(x.bookingDate).getDate(), new Date(x.valueDate).getDate())).Max();

        return this.ConstructDate(year, month, day);
    }

    public async RequestNewestYearMonth(): Promise<YearMonth>
    {
        const response = await this.apiService.data.years.get();
        const year = response.data.Values().Max();

        const response2 = await this.apiService.years._any_.months.get(year);
        const month = response2.data.Values().Max();

        return {
            year,
            month
        };
    }

    //Private methods
    private ConstructDate(year: number, month: number, day: number)
    {
        const timeStamp = Date.UTC(year, month - 1, day);
        return new Date(timeStamp);
    }
}