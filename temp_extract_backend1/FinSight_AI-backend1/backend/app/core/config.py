from functools import lru_cache

from pydantic import Field
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
	model_config = SettingsConfigDict(env_file=".env", env_file_encoding="utf-8", extra="ignore")

	app_name: str = Field(default="FinSight AI API")
	app_env: str = Field(default="development")
	api_prefix: str = Field(default="/api/v1")

	# LLM configuration (optional in MVP; app still works in fallback mode).
	openai_api_key: str | None = Field(default=None)
	openai_model: str = Field(default="gpt-4o-mini")

	# External providers for your recommended MVP stack.
	twelve_data_api_key: str | None = Field(default=None)
	twelve_data_base_url: str = Field(default="https://api.twelvedata.com")

	finnhub_api_key: str | None = Field(default=None)
	finnhub_base_url: str = Field(default="https://finnhub.io/api/v1")

	marketaux_api_key: str | None = Field(default=None)
	marketaux_base_url: str = Field(default="https://api.marketaux.com/v1")

	fmp_api_key: str | None = Field(default=None)
	fmp_base_url: str = Field(default="https://financialmodelingprep.com/api/v3")

	# Safety toggles for local and low-limit testing.
	use_mock_market_data: bool = Field(default=True)
	use_mock_news_data: bool = Field(default=True)
	use_mock_macro_data: bool = Field(default=True)
	use_mock_regulatory_data: bool = Field(default=True)
	use_llm_fallback: bool = Field(default=True)

	# RAG behavior
	rag_top_k: int = Field(default=3)


@lru_cache
def get_settings() -> Settings:
	return Settings()


settings = get_settings()
