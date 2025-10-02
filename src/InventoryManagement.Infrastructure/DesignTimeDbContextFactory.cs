using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Design;

namespace InventoryManagement.Infrastructure;

public class DesignTimeDbContextFactory : IDesignTimeDbContextFactory<AppDbContext>
{
	public AppDbContext CreateDbContext(string[] args)
	{
		var optionsBuilder = new DbContextOptionsBuilder<AppDbContext>();
		var connectionString = "server=localhost;port=3306;database=inventory_db;user=root;password=Password123!;TreatTinyAsBoolean=true;";
		var serverVersion = ServerVersion.Create(new Version(8, 0, 0), Pomelo.EntityFrameworkCore.MySql.Infrastructure.ServerType.MySql);
		optionsBuilder.UseMySql(connectionString, serverVersion);
		return new AppDbContext(optionsBuilder.Options);
	}
} 