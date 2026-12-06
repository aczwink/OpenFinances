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

import { Injectable, Component, JSX_CreateElement, ProgressSpinner } from "@aczwink/acfrontend";
import { APIService } from "../services/APIService";
import { TransactionsTableComponent } from "../TransactionsTableComponent";
import { TransactionDTO } from "../../dist/api";

@Injectable
export class ViewAdministeredMoneyComponent extends Component<{ accountName: string; }>
{
    constructor(private apiService: APIService)
    {
        super();

        this.transactions = null;
    }
    
    protected Render(): RenderValue
    {
        if(this.transactions === null)
            return <ProgressSpinner />;

        return <TransactionsTableComponent transactions={this.transactions} />;
    }

    //Event handlers
    override async OnInitiated(): Promise<void>
    {
        const response = await this.apiService.accounts._any_.transactions.get(this.input.accountName);
        this.transactions = response.data;
    }

    //State
    private transactions: TransactionDTO[] | null;
}