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

import { Injectable, Component, ProgressSpinner, JSX_CreateElement, JSX_Fragment, FormField, Select } from "@aczwink/acfrontend";
import { APIService } from "../services/APIService";
import { MonthToShortString } from "./months";
import { YearMonth } from "../services/DateService";

@Injectable
export class YearMonthSelectorComponent extends Component<{ value: YearMonth; onSelectionChanged: (newValue: YearMonth) => void }>
{
    constructor(private apiService: APIService)
    {
        super();

        this.months = [];
        this.years = null;
    }

    protected Render()
    {
        if(this.years === null)
            return <ProgressSpinner />;

        return <>
                <div className="col">
                    <FormField title="Year">
                        <Select onChanged={this.OnYearSelectionChanged.bind(this)}>
                            {this.years.map(x => <option selected={this.input.value.year === x} value={x}>{x.toString()}</option>)}
                        </Select>
                    </FormField>
                </div>
                <div className="col">
                    <FormField title="Month">
                        <Select onChanged={this.OnMonthSelectionChanged.bind(this)}>
                            {this.months.map(x => <option selected={this.input.value.month === x} value={x}>{MonthToShortString(x)}</option>)}
                        </Select>
                    </FormField>
                </div>
            </>;
    }

    //Private methods
    private InformAboutChangedSelection(month: number, year: number)
    {
        if((this.input.value.month !== month) || (this.input.value.year !== year))
        {
            this.input.onSelectionChanged({
                month,
                year
            });
        }
    }

    private async SelectYear(year: number)
    {
        const response = await this.apiService.years._any_.months.get(year);
        response.data.SortBy(x => x);
        this.months = response.data;

        if(this.months.Contains(this.input.value.month))
            this.InformAboutChangedSelection(this.input.value.month, year);
        else
            this.InformAboutChangedSelection(this.months.Last(), year);
    }

    //Event handlers
    override async OnInitiated(): Promise<void>
    {
        const response = await this.apiService.data.years.get();

        response.data.SortBy(x => x)
        this.years = response.data;

        this.SelectYear(this.input.value.year);
    }

    private OnMonthSelectionChanged(selection: string[])
    {
        this.InformAboutChangedSelection(parseInt(selection[0]!), this.input.value.year);
    }

    private OnYearSelectionChanged(selection: string[])
    {
        this.SelectYear(parseInt(selection[0]!));
    }

    //State
    private months: number[];
    private years: number[] | null;
}