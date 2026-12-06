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

import { Injectable, Component, RouterState, ProgressSpinner, JSX_CreateElement } from "@aczwink/acfrontend";
import { APIService } from "../services/APIService";
import { AccountDTO, AccountType } from "../../dist/api";
import { ViewCreditCardAccountComponent } from "./ViewCreditCardAccountComponent";
import { ViewAdministeredMoneyComponent } from "./ViewAdministeredMoneyComponent";

@Injectable
export class ViewAccountComponent extends Component
{
    constructor(routerState: RouterState, private apiService: APIService)
    {
        super();

        this.accountName = routerState.routeParams.accountName!;
        this.account = null;
    }
    
    protected Render(): RenderValue
    {
        if(this.account === null)
            return <ProgressSpinner />;

        switch(this.account.type)
        {
            case AccountType.AdministeredMoney:
                return <ViewAdministeredMoneyComponent accountName={this.accountName} />;
            case AccountType.CreditCard:
                return <ViewCreditCardAccountComponent accountName={this.accountName} />;
        }
        return "FIXME: " + this.account.type;
    }

    //Event handlers
    override async OnInitiated(): Promise<void>
    {
        const response = await this.apiService.accounts.get();
        this.account = response.data.find(x => x.name === this.accountName)!;
    }

    //State
    private accountName: string;
    private account: AccountDTO | null;
}