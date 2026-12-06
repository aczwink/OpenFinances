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

import { Injectable, Component, ProgressSpinner, JSX_CreateElement, JSX_Fragment, Anchor, BootstrapIcon } from "@aczwink/acfrontend";
import { APIService } from "./services/APIService";
import { AccountDTO, AccountType, Balance, MonthlyBalance } from "../dist/api";
import { LineChartComponent } from "./charts/LineChartComponent";
import { VerticalBarChartComponent } from "./charts/VerticalBarChartComponent";
import { RenderEuroAmount } from "./shared/money";
import { DateService } from "./services/DateService";
import { DateSelectorComponent } from "./shared/DateSelectorComponent";

@Injectable
export class BalanceComponent extends Component
{
    constructor(private apiService: APIService, private dateService: DateService)
    {
        super();

        this.data = null;
        this.monthlyBalances = [];
        this.accounts = null;
        this.selectedDate = new Date;
    }

    protected Render()
    {
        return <>
            <div className="row">
                <DateSelectorComponent value={this.selectedDate} onSelectionChanged={this.OnDateSelectionChanged.bind(this)} />
            </div>
            {this.RenderBody()}
        </>;
    }

    //Private methods
    private async LoadBalance()
    {
        this.data = null;

        const response2 = await this.apiService.balance.get({
            untilDate: this.dateService.DateToAPIFormat(this.selectedDate)
        });
        this.monthlyBalances = response2.data;

        const response = await this.apiService.balance.date.get({
            date: this.dateService.DateToAPIFormat(this.selectedDate)
        });

        this.data = response.data;
    }

    private RenderAccountIcon(accountName: string)
    {
        switch(this.accounts!.find(x => x.name === accountName)!.type)
        {
            case AccountType.AdministeredMoney:
                return <BootstrapIcon>briefcase-fill</BootstrapIcon>;
            case AccountType.CreditCard:
                return <BootstrapIcon>credit-card-fill</BootstrapIcon>;
            case AccountType.TransactionAccount:
                return <BootstrapIcon>piggy-bank-fill</BootstrapIcon>;
        }
    }

    private RenderBody()
    {
        if((this.data === null) || (this.accounts === null))
            return <ProgressSpinner />;

        const labels = this.data.accountBalances.map(x => x.accountName);
        const balances = this.data.accountBalances.map(x => x.balance);

        const labels2 = this.monthlyBalances.map(x => x.date);
        const monthlyBalances = this.monthlyBalances.map(x => x.balance);

        return <>
            <div className="row">
                <div className="col">
                    <table className="table table-striped table-hover table-sm">
                        <thead>
                            <tr>
                                <th>Account</th>
                                <th>Balance</th>
                            </tr>
                        </thead>
                        <tbody>
                            {this.data.accountBalances.map(x => <tr>
                                <td>{this.RenderAccountIcon(x.accountName)} <Anchor route={"/accounts/" + x.accountName}>{x.accountName}</Anchor></td>
                                <td>{RenderEuroAmount(x.balance)}</td>
                            </tr>)}
                            <tr>
                                <td>Total</td>
                                <td>{RenderEuroAmount(this.data.balance)}</td>
                            </tr>
                        </tbody>
                    </table>
                </div>
                <div className="col">
                    <VerticalBarChartComponent labels={labels} dataSets={[{ label: "", values: balances }]} />
                </div>
            </div>
            <LineChartComponent labels={labels2} line={monthlyBalances} />
        </>;
    }

    //Event handlers
    private OnDateSelectionChanged(newDate: Date)
    {
        this.selectedDate = newDate;
        this.LoadBalance();
    }

    override async OnInitiated(): Promise<void>
    {
        this.selectedDate = await this.dateService.RequestNewestDate();

        const response3 = await this.apiService.accounts.get();
        this.accounts = response3.data;

        this.LoadBalance();
    }

    //State
    private data: Balance | null;
    private monthlyBalances: MonthlyBalance[];
    private accounts: AccountDTO[] | null;
    private selectedDate: Date;
}