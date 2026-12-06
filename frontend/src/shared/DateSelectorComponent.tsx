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

import { Injectable, Component, JSX_CreateElement, JSX_Fragment, FormField, IntegerSpinner } from "@aczwink/acfrontend";
import { YearMonthSelectorComponent } from "./YearMonthSelectorComponent";
import { DateService, YearMonth } from "../services/DateService";

@Injectable
export class DateSelectorComponent extends Component<{ value: Date; onSelectionChanged: (newValue: Date) => void }>
{
    constructor(private dateService: DateService)
    {
        super();
    }

    protected Render()
    {
        return <>
            <YearMonthSelectorComponent value={{ month: this.input.value.getMonth() + 1, year: this.input.value.getFullYear() }} onSelectionChanged={this.OnYearMonthSelectionChanged.bind(this)} />
            <div className="col">
                <FormField title="Day">
                    <IntegerSpinner min={1} value={this.input.value.getDate()} onChanged={this.OnDaySelectionChanged.bind(this)} />
                </FormField>
            </div>
        </>;
    }

    //Event handlers
    private OnDaySelectionChanged(newDay: number)
    {
        const dt = this.dateService.ConstructDateFromDateWithDay(this.input.value, newDay);
        this.input.onSelectionChanged(dt);
    }

    private OnYearMonthSelectionChanged(newValue: YearMonth)
    {
        const dt = this.dateService.ConstructDateInMonth(newValue.year, newValue.month, this.input.value.getDate());
        this.input.onSelectionChanged(dt);
    }
}