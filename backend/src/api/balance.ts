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
import { APIController, Get, Query } from "@aczwink/acts-util-apilib";
import { AccountBalance, AccountService } from "../services/AccountService";
import { CalendarDate } from "../model/CalendarDate";
import { Of } from "@aczwink/acts-util-core";

interface MonthlyBalance
{
    date: string;
    balance: number;
}

interface AccountBalanceDTO
{
    accountName: string;
    balance: number;
}

interface Balance
{
    accountBalances: AccountBalanceDTO[];
    balance: number;
}

@APIController("balance")
class _api_
{
    constructor(private accountService: AccountService)
    {
    }

    @Get()
    public RequestMonthlyBalances(
        @Query untilDate: string
    )
    {
        const minDate = this.accountService.QueryFirstTransactionDate();
        const maxDate = CalendarDate.ConstructFromISOString(untilDate);

        let d = new CalendarDate(minDate.year, minDate.month, 15);
        const result: MonthlyBalance[] = [];
        while(d.IsBefore(maxDate))
        {
            const balance = this.accountService.QueryAccountBalances(d).Values()
                .Map(x => this.GetBalanceSign(x))
                .Accumulate( (a, b) => a.add(b));

            result.push({
                balance: balance.toNumber(),
                date: d.ToISOString()
            });

            if(d.month === 12)
                d = new CalendarDate(d.year + 1, 1, 15);
            else
                d = new CalendarDate(d.year, d.month + 1, 15);
        }

        return result;
    }

    @Get("date")
    public async RequestBalances(
        @Query date: string
    )
    {
        const typedDate = CalendarDate.ConstructFromISOString(date);
        const accountBalances = this.accountService.QueryAccountBalances(typedDate);

        return Of<Balance>({
            accountBalances: accountBalances.map(x => Of<AccountBalanceDTO>({
                accountName: x.accountName,
                balance: x.balance.toNumber()
            })),
            balance: accountBalances.map(this.GetBalanceSign.bind(this)).reduce((x, y) => x.add(y)).toNumber()
        })
    }

    //Private methods
    private GetBalanceSign(accountBalance: AccountBalance)
    {
        const data = this.accountService.QueryAccountData(accountBalance.accountName);
        if(data.type === "administered-money")
            return accountBalance.balance.multiply(-1);
        return accountBalance.balance;
    }
}