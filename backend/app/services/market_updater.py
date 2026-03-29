import asyncio
import yfinance as yf
from ..models.db_models import Portfolio
from decimal import Decimal

async def update_portfolios_realtime():
    while True:
        try:
            # 1. Fetch all portfolios from the db
            portfolios = await Portfolio.find_all().to_list()
            
            for portfolio in portfolios:
                if not portfolio.holdings:
                    continue
                
                # Extract tickers for this portfolio
                # Example yfinance compatibility: RELIANCE -> RELIANCE.NS, mostly we assume `.NS` applies for Indian stocks
                tickers = []
                for h in portfolio.holdings:
                    ticker = h.get('ticker', '')
                    if not ticker.endswith('.NS') and not ticker.endswith('.BO'):
                        ticker += '.NS'
                    tickers.append(ticker)
                
                if not tickers:
                    continue
                
                # 2. Fetch realtime data using yfinance
                # Downloading all at once for efficiency
                # yf.download might be heavy if called every 10s. Let's do it every 60s
                data = yf.download(tickers, period="1d", interval="1m", progress=False)
                
                if data.empty:
                    continue

                total_pnl = Decimal("0.0")
                total_value = Decimal("0.0")
                daily_pnl = Decimal("0.0")
                
                updated_holdings = []
                for h in portfolio.holdings:
                    stock_ticker = h.get('ticker', '')
                    check_ticker = stock_ticker + '.NS' if not stock_ticker.endswith('.NS') and not stock_ticker.endswith('.BO') else stock_ticker
                    
                    try:
                        # Depending on single or multiple tickers, yfinance dataframe structure varies
                        if len(tickers) == 1:
                            current_price = data['Close'].iloc[-1]
                            open_price = data['Open'].iloc[0]
                        else:
                            current_price = data['Close'][check_ticker].iloc[-1]
                            open_price = data['Open'][check_ticker].iloc[0]
                             
                        cmp = Decimal(str(current_price.item() if hasattr(current_price, 'item') else current_price))
                        open_p = Decimal(str(open_price.item() if hasattr(open_price, 'item') else open_price))
                        qty = Decimal(str(h.get('qty', 0)))
                        avg_buy = Decimal(str(h.get('avg_buy', 1)))
                        
                        holding_value = cmp * qty
                        pnl = holding_value - (avg_buy * qty)
                        pnl_pct = (pnl / (avg_buy * qty)) * 100 if (avg_buy * qty) > 0 else Decimal("0")
                        
                        # daily pnl
                        d_pnl = (cmp - open_p) * qty
                        
                        # Update holding details
                        h['cmp'] = round(cmp, 2)
                        h['pnl'] = round(pnl, 2)
                        h['pnl_pct'] = round(float(pnl_pct), 2)
                        
                        updated_holdings.append(h)
                        total_value += holding_value
                        total_pnl += pnl
                        daily_pnl += d_pnl
                        
                    except Exception as e:
                        print(f"Failed to process ticker {stock_ticker}: {e}")
                        updated_holdings.append(h)
                
                # 3. Save aggregated stats back to the DB
                if total_value > 0:
                    portfolio.total_value = round(total_value, 2)
                    portfolio.total_pnl = round(total_pnl, 2)
                    portfolio.daily_pnl = round(daily_pnl, 2)
                    portfolio.daily_pnl_pct = float(round((daily_pnl / total_value) * 100, 2))
                    
                    total_invested = total_value - total_pnl
                    portfolio.total_pnl_pct = float(round((total_pnl / total_invested) * 100, 2)) if total_invested > 0 else 0.0

                    # Update sector allocation logic placeholder
                    for alloc in portfolio.sector_allocation:
                        pass # you would recalculate it based on updated holdings here
                        
                    portfolio.holdings = updated_holdings
                    await portfolio.save()
                    print(f"Updated realtime data for Portfolio: {portfolio.portfolio_name} | Total Value: {portfolio.total_value}")
                    
        except Exception as e:
            print(f"Error in realtime update pipeline: {e}")
        
        # Sleep for 60 seconds (rate limiting to avoid yfinance bans)
        await asyncio.sleep(60)

def start_realtime_pipeline():
    asyncio.create_task(update_portfolios_realtime())
