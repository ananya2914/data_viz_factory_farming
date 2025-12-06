import pandas as pd

df = pd.read_csv("data/slaughter_counts.csv")

# Keep only slaughter rows
slaughter_df = df[df["Element"] == "Producing Animals/Slaughtered"].copy()

print("Rows with slaughter data:", len(slaughter_df))

# Identify all year columns
year_cols = [c for c in slaughter_df.columns if c.startswith("Y")]

# Latest year column
latest_year_col = max(year_cols)
print("Latest year column:", latest_year_col)

# 4. Total animals killed in the latest year (sum across all species + countries)
total_killed_latest = slaughter_df[latest_year_col].fillna(0).sum()
print(f"Total animals slaughtered in {latest_year_col[1:]}: {total_killed_latest:,.0f}")

# 5. Convert to deaths per second
seconds_in_year = 365 * 24 * 60 * 60  # ignore leap years
deaths_per_second = total_killed_latest / seconds_in_year

print(f"Estimated deaths per second: {deaths_per_second:,.2f}")