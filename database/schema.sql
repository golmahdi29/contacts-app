IF OBJECT_ID(N'dbo.Contacts', N'U') IS NULL
BEGIN
    CREATE TABLE dbo.Contacts
    (
        ContactId       INT             IDENTITY(1, 1) NOT NULL,
        FirstName       NVARCHAR(100)   NOT NULL,
        LastName        NVARCHAR(100)   NULL,
        PhoneNumber     NVARCHAR(20)    NOT NULL,
        AlternativePhone NVARCHAR(20)   NULL,
        Email           NVARCHAR(200)   NULL,
        Address         NVARCHAR(500)   NULL,
        Description     NVARCHAR(1000)  NULL,
        CONSTRAINT PK_Contacts PRIMARY KEY CLUSTERED (ContactId),
        CONSTRAINT UQ_Contacts_PhoneNumber UNIQUE (PhoneNumber)
    );
END;

IF NOT EXISTS (
    SELECT 1
    FROM sys.indexes
    WHERE name = N'IX_Contacts_Name'
      AND object_id = OBJECT_ID(N'dbo.Contacts')
)
BEGIN
    CREATE INDEX IX_Contacts_Name ON dbo.Contacts (LastName, FirstName);
END;
