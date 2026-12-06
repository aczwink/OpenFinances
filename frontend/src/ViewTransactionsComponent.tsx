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

import { Injectable, Component, JSX_CreateElement, JSX_Fragment, ProgressSpinner, Select, FormField } from "@aczwink/acfrontend";
import { APIService } from "./services/APIService";
import { TransactionDTO, TransactionStatistics } from "../dist/api";
import { VerticalBarChartComponent } from "./charts/VerticalBarChartComponent";
import { DoughnutChartComponent } from "./charts/DoughnutChartComponent";
import { TransactionsTableComponent } from "./TransactionsTableComponent";
import { YearMonthSelectorComponent } from "./shared/YearMonthSelectorComponent";
import { DateService, YearMonth } from "./services/DateService";

@Injectable
export class ViewTransactionsComponent extends Component
{
    constructor(private apiService: APIService, private dateService: DateService)
    {
        super();

        this.accounts = null;
        this.selectedAccountIndex = -1;
        this.selectedDateRange = { month: 0, year: 0 };
        this.transactions = [];
        this.stats = null;
    }

    protected Render()
    {
        if(this.accounts === null)
            return <ProgressSpinner />;

        return <>
            <div className="row">
                <YearMonthSelectorComponent value={this.selectedDateRange} onSelectionChanged={this.OnSelectedDateRangeChanged.bind(this)} />
                <div className="col">
                    <FormField title="Account">
                        <Select onChanged={this.OnAccountSelectionChanged.bind(this)}>
                            <option selected={this.selectedAccountIndex === -1} value={-1}>All</option>
                            {this.accounts.map( (x, i) => <option selected={this.selectedAccountIndex === i} value={i}>{x}</option>)}
                        </Select>
                    </FormField>
                </div>
            </div>
            <div className="row justify-content-evenly">
                <div className="col-4">
                    {this.RenderIncomeOutcomeChart()}
                </div>
                <div className="col-2">
                    {this.RenderTagsSpendingsChart()}
                </div>
            </div>
            {this.RenderResults()}
        </>;
    }

    //Private methods
    private async LoadData()
    {
        this.transactions = null;
        this.stats = null;

        const query = (this.selectedAccountIndex === -1) ? {} : { accountName: this.accounts![this.selectedAccountIndex]! };

        const response = await this.apiService.years._any_.month._any_.transactions.get(this.selectedDateRange.year, this.selectedDateRange.month, query);
        const loaded = response.data;
        
        const response2 = await this.apiService.years._any_.month._any_.stats.get(this.selectedDateRange.year, this.selectedDateRange.month, query);
        this.stats = response2.data;
        
        loaded.SortByDescending(x => x.bookingDate);
        this.transactions = loaded;
    }

    private RenderIncomeOutcomeChart()
    {
        if(this.stats === null)
            return <ProgressSpinner />;

        return <VerticalBarChartComponent labels={["Income", "Outgoings"]} dataSets={[{ label: "", values: [this.stats.income, -this.stats.outgoings] }]} />;
    }

    private RenderResults()
    {
        if(this.transactions === null)
            return <ProgressSpinner />;

        return <TransactionsTableComponent transactions={this.transactions} />;
    }

    private RenderTagsSpendingsChart()
    {
        if(this.stats === null)
            return <ProgressSpinner />;

        const labels = this.stats.tagSpendings.map(x => x.tag);
        const values = this.stats.tagSpendings.map(x => x.amount);
        return <DoughnutChartComponent labels={labels} values={values} />;
    }

    //Event handlers
    private OnAccountSelectionChanged(selection: string[])
    {
        this.selectedAccountIndex = parseInt(selection[0]!);

        this.LoadData();
    }

    override async OnInitiated(): Promise<void>
    {
        this.selectedDateRange = await this.dateService.RequestNewestYearMonth();

        const response = await this.apiService.accounts.get();
        this.accounts = response.data.map(x => x.name);

        this.LoadData();
    }

    private OnSelectedDateRangeChanged(newValue: YearMonth)
    {
        this.selectedDateRange = newValue;
        this.LoadData();
    }

    //State
    private accounts: string[] | null;
    private selectedAccountIndex: number;
    private selectedDateRange: YearMonth;
    private transactions: TransactionDTO[] | null;
    private stats: TransactionStatistics | null;
}